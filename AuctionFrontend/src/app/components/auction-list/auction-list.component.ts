import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuctionService, Auction } from '../../services/auction.service';
import { Observable } from 'rxjs';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-app-auction-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './auction-list.component.html',
  styleUrl: './auction-list.component.css'
})
export class AuctionListComponent implements OnInit, OnDestroy {
  auctions$: Observable<Auction[]>;
  
  // תיקון: השם נמשך מה-Service ולא מוגרל מחדש
  userName: string = ''; 
  
  statusMessage: string = '';
  isError: boolean = false;
  private timerInterval: any;

  constructor(private auctionService: AuctionService) {
    this.auctions$ = this.auctionService.auctions$;
  }

  ngOnInit(): void {
    // משיכת השם הקבוע מה-Service
    this.userName = this.auctionService.getUserName();
    
    this.auctionService.getAuctions();
    
    // טיימר שמרענן את התצוגה כל שנייה עבור השעון
    this.timerInterval = setInterval(() => {
      // אנגולר יזהה שינוי ויעדכן את ה-HTML אוטומטית
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  getRemainingTime(endTime: string | Date): string {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;

    if (diff <= 0) return 'הסתיים';

    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const m = minutes < 10 ? '0' + minutes : minutes;
    const s = seconds < 10 ? '0' + seconds : seconds;

    return `${m}:${s}`;
  }

  submitBid(auctionId: number, currentPrice: number) {
    const bidAmount = Number(currentPrice) + 50;

    // שליחה עם ה-userName הקבוע
    this.auctionService.placeBid(auctionId, bidAmount, this.userName).subscribe({
      next: (res) => {
        this.statusMessage = res.message || 'ההצעה התקבלה בהצלחה!';
        this.isError = false;
        this.autoClearMessage();
      },
      error: (err) => {
        this.statusMessage = err.error?.message || 'שגיאה בהגשת ההצעה';
        this.isError = true;
        this.autoClearMessage();
      }
    });
  }

  private autoClearMessage() {
    setTimeout(() => {
      this.statusMessage = '';
    }, 2000); 
  }
}