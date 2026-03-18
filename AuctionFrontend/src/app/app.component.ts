import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuctionListComponent } from './components/auction-list/auction-list.component'; // הוספי את זה

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AuctionListComponent], // הוסיפי את AuctionListComponent לכאן
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'AuctionFrontend';
}