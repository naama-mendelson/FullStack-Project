import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router'; // חשוב מאוד להוסיף את זה!
import { AuctionService, Auction } from '../../services/auction.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-auction-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule], // הוספנו RouterModule כאן
  templateUrl: './auction-list.component.html',
  styleUrl: './auction-list.component.css'
})
export class AuctionListComponent implements OnInit, OnDestroy {
  auctions$: Observable<Auction[]>;
  userName: string = 'משתמש_' + Math.floor(Math.random() * 100);
  
  statusMessage: string = '';
  isError: boolean = false;
  private timerInterval: any;

  constructor(private auctionService: AuctionService) {
    this.auctions$ = this.auctionService.auctions$;
  }

  ngOnInit(): void {
    this.auctionService.getAuctions();
    
    // רענון ה-UI כל שנייה עבור הטיימר
    this.timerInterval = setInterval(() => {}, 1000);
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
}