import { Component } from '@angular/core';
import { NavbarComponent } from '../../navbar/navbar.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-show-meals',
  imports: [NavbarComponent, CommonModule],
  templateUrl: './show-meals.component.html',
  styleUrl: './show-meals.component.css'
})
export class ShowMealsComponent {
  private restaurantID! : string;
  private mealID! : string;
  public meal : any;
  
  public nutrients: { [key: string]: { amount: number, unit: string } } = {};

  constructor(private route: ActivatedRoute, private apiService: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.restaurantID = params['id'];
      this.mealID = params['idMeal'];

      this.apiService.getMealById(this.restaurantID, this.mealID).subscribe({
        next: (data: any) => {
          this.meal = data.meal;
          this.nutrients = data.nutrients;
        }
      })
    })
  }

  goBack() {
    return this.router.navigate([`/restaurant/${this.restaurantID}`])
  }
}
