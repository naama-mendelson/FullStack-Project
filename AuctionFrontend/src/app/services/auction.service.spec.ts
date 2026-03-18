import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Auction {
  id: number;
  itemName: string;
  currentPrice: number;
  highBidder: string;
  endTime: string; // ב-JSON זה מגיע כסטרינג
  isClosed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuctionService {
  // ודאי שהפורט כאן (5001/5000) זהה למה שמופיע לך ב-Swagger
// שני את השורות האלו בתוך ה-Class:
private apiUrl = 'http://localhost:5000/api/auctions'; 
private hubUrl = 'http://localhost:5000/auctionHub';
  private hubConnection!: signalR.HubConnection;

  private auctionsSubject = new BehaviorSubject<Auction[]>([]);
  auctions$ = this.auctionsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.startConnection();
    this.getAuctions(); // טעינה ראשונית
  }

  getAuctions() {
    this.http.get<Auction[]>(this.apiUrl).subscribe(data => {
      this.auctionsSubject.next(data);
    });
  }

  placeBid(auctionId: number, amount: number, userName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/bid`, { auctionId, amount, userName });
  }

  private startConnection() {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl)
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start()
      .then(() => console.log('SignalR Connected'))
      .catch(err => console.error('SignalR Error: ', err));

    this.hubConnection.on('UpdatePrice', (id: number, price: number, user: string) => {
      const current = this.auctionsSubject.value;
      const index = current.findIndex(a => a.id === id);
      if (index !== -1) {
        current[index].currentPrice = price;
        current[index].highBidder = user;
        this.auctionsSubject.next([...current]);
      }
    });
  }
}