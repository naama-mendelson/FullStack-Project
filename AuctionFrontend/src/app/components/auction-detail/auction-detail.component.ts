import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuctionService, Auction } from '../../services/auction.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-auction-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './auction-detail.component.html',
  styleUrl: './auction-detail.component.css'
})
export class AuctionDetailComponent implements OnInit, OnDestroy {
  auction: Auction | undefined;
  
  // שינוי 1: השם כבר לא מוגרל כאן, אלא נמשך מה-Service
  userName: string = ''; 
  
  statusMessage: string = '';
  isError: boolean = false;
  
  private subscription: Subscription | undefined;
  private timerInterval: any;

  constructor(
    private route: ActivatedRoute,
    private auctionService: AuctionService,
    private router: Router
  ) {}

  ngOnInit() {
    // שינוי 2: משיכת השם הקבוע מה-Service בטעינה
    this.userName = this.auctionService.getUserName();

    const id = Number(this.route.snapshot.paramMap.get('id'));
    
    this.subscription = this.auctionService.auctions$.subscribe(list => {
      this.auction = list.find(a => a.id === id);
    });

    // הפעלת הטיימר לעדכון התצוגה של השעון
    this.timerInterval = setInterval(() => {
      // כאן אפשר להוסיף לוגיקה אם רוצים שהשעון יזוז ויזואלית
    }, 1000);
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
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
    return `${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  }

  submitBid() {
    if (!this.auction) return;
    
    // הצעה גבוהה ב-50 מהמחיר הנוכחי
    const bidAmount = this.auction.currentPrice + 50;

    // שינוי 3: שליחת ההצעה עם ה-userName הקבוע מה-Service
    this.auctionService.placeBid(this.auction.id, bidAmount, this.userName).subscribe({
      next: (res) => {
        this.statusMessage = res.message;
        this.isError = false;
        setTimeout(() => this.statusMessage = '', 3000);
      },
      error: (err) => {
        this.statusMessage = err.error?.message || 'שגיאה';
        this.isError = true;
        setTimeout(() => this.statusMessage = '', 3000);
      }
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }
}