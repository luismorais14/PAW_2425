import { Component, Input } from '@angular/core';
import { NavbarComponent } from '../../navbar/navbar.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { HttpClient } from '@angular/common/http';
import { ReviewsComponent } from '../../reviewsInsert/reviewsInsert.component';
import { ShowReviewsComponent } from '../../show-reviews/show-reviews.component';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-show-restaurant',
  standalone: true,
  imports: [
    NavbarComponent,
    CommonModule,
    ReviewsComponent,
    ShowReviewsComponent,
  ],
  templateUrl: './show-restaurant.component.html',
  styleUrl: './show-restaurant.component.css',
})
export class ShowRestaurantComponent {
  private user: any;
  private restaurantId!: string;
  public cartCount: number = 0;
  public restaurant: any;
  public meals: any;
  public topMeal: any;
  public auth: boolean;
  public totalReviews: any;
  public rating: any;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router,
    private http: HttpClient,
    private cartService: CartService
  ) {
    apiService.getUser().subscribe({
      next: (data: any) => {
        this.user = data;
      },
    });

    if (localStorage.length < 1) {
      this.auth = false;
    } else {
      this.auth = true;
    }
  }

  ngOnInit(): void {
    this.restaurantId = this.route.snapshot.paramMap.get('id')!;

    this.apiService.getRestaurantById(this.restaurantId).subscribe({
      next: (data: any) => {
        console.log(data);
        this.restaurant = data.restaurant;
        this.meals = data.meals;
        this.topMeal = data.topDish;
        this.totalReviews = data.totalReviews;
        this.rating = data.averageRating;
      },
      error: (err) => {
        console.error('Error loading restaurant', err);
      },
    });
  }

  getMealCategories(): string[] {
    return Object.keys(this.meals);
  }

  openByDocument() {
    const modalElement = document.getElementById('informationModal');

    if (modalElement) {
      const modal = new Modal(modalElement);
      modal.show();
    }
  }

  openMeal(idMeal: number) {
    this.router.navigate([`/restaurant/${this.restaurantId}/meal/${idMeal}`]);
  }

  addToCart(meal: any) {
    this.cartService.addToCart(meal, this.restaurantId, this.user._id);
  }
}
