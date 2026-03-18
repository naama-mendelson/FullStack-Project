import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Auction {
  id: number;
  itemName: string;
  currentPrice: number;
  highBidder: string;
  endTime: Date;
  isClosed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuctionService {
  private apiUrl = 'http://localhost:5000/api/auctions'; 
  private hubUrl = 'http://localhost:5000/auctionHub';
  private hubConnection!: signalR.HubConnection;

  // ניהול המשתמש הקבוע
  private readonly USER_KEY = 'auction_user_name';
  private currentUserName: string = '';

  private auctionsSubject = new BehaviorSubject<Auction[]>([]);
  auctions$ = this.auctionsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeUser(); // הגדרת המשתמש מיד עם עליית השירות
    this.startConnection();
  }

  // --- ניהול זהות משתמש ---
  
  private initializeUser() {
    // בדיקה האם כבר קיים משתמש שמור בדפדפן
    const savedUser = localStorage.getItem(this.USER_KEY);
    
    if (savedUser) {
      this.currentUserName = savedUser;
    } else {
      // אם אין, נגריל שם פעם אחת ונשמור אותו לתמיד
      this.currentUserName = 'User_' + Math.floor(Math.random() * 10000);
      localStorage.setItem(this.USER_KEY, this.currentUserName);
    }
    console.log('Current Identity:', this.currentUserName);
  }

  // פונקציה שתאפשר לקומפוננטות למשוך את השם הקבוע
  getUserName(): string {
    return this.currentUserName;
  }

  // --- לוגיקה של המכירות ---

  getAuctions() {
    this.http.get<Auction[]>(this.apiUrl).subscribe(data => {
      this.auctionsSubject.next(data);
    });
  }

  placeBid(auctionId: number, amount: number, userName: string): Observable<any> {
    // הערה: בגלל ששמרנו את ה-userName ב-Service, אפשר אפילו 
    // להשתמש ב-this.currentUserName כאן ישירות במקום להעביר מהקומפוננטה
    return this.http.post(`${this.apiUrl}/bid`, { auctionId, amount, userName });
  }

  private startConnection() {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl)
      .withAutomaticReconnect() // שיפור: ינסה להתחבר מחדש אוטומטית אם האינטרנט יתנתק
      .build();

    this.hubConnection.start()
      .then(() => {
        console.log('SignalR Connected!');
        this.getAuctions();
      })
      .catch(err => console.error('SignalR Error: ', err));

    this.hubConnection.on('UpdateAuction', (updatedAuction: Auction) => {
      const currentAuctions = this.auctionsSubject.value;
      const index = currentAuctions.findIndex(a => a.id === updatedAuction.id);
      
      if (index !== -1) {
        currentAuctions[index] = updatedAuction;
        this.auctionsSubject.next([...currentAuctions]);
      } else {
        // אם מדובר במכירה חדשה שנוספה בזמן אמת
        this.auctionsSubject.next([...currentAuctions, updatedAuction]);
      }
    });
  }
}