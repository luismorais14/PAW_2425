import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { NavbarComponent } from '../../navbar/navbar.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  imports: [NavbarComponent, CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  public restaurants: any[] = [];
  public orderSuccess: boolean = false;
  public searchTerm: string = '';

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const success = localStorage.getItem('orderSuccess');

    if (success === 'true') {
      this.orderSuccess = true;
      localStorage.removeItem('orderSuccess');
      setTimeout(() => (this.orderSuccess = false), 5000);
    }

    this.apiService.getRestaurants().subscribe({
      next: (data: any) => {
        this.restaurants = data;
      },
    });
  }

  searchRestaurants(): void {
    const searchTerm = this.searchTerm.toLowerCase();
    this.apiService.getRestaurants().subscribe({
      next: (data: any) => {
        this.restaurants = data.filter((restaurant: any) =>
          restaurant.name.toLowerCase().includes(searchTerm)
        );
      },
    });
  }
}
