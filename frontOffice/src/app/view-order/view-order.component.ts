import { Component } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { Modal } from 'bootstrap';
import { ApiService } from '../services/api.service';
import { ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { OrderServiceService } from '../services/orders.service';


@Component({
  selector: 'app-view-order',
  imports: [NavbarComponent, FormsModule, CommonModule],
  templateUrl: './view-order.component.html',
  styleUrl: './view-order.component.css'
})
export class ViewOrderComponent {
  order: any;
  public restaurant: any;
  public pricebeforeService = 0;
  public paymentMethod: string = '';
  public deliveryMethod: string = '';
  public deliveryError: boolean = false;
  public paymentError: boolean = false;


  public auth: boolean;

  @ViewChild(NavbarComponent) navbar!: NavbarComponent;

  constructor(private apiService: ApiService, private router: Router, private location: Location, private orderService: OrderServiceService, private route: ActivatedRoute) {
    if (localStorage.length < 1) {
      this.auth = false;
    } else {
      this.auth = true;
    }
  }

  goBack() {
    this.location.back();
  }


  ngOnInit(): void {
    let orderId = this.route.snapshot.paramMap.get('id')!;
    this.orderService.getOrder(orderId).subscribe({
      next: (data: any) => {
        console.log('Dados da ordem recebidos:', data);
        if (!data) {
          console.error('Nenhum dado retornado para a ordem');
          this.router.navigate(['/home']);
          return;
        }
       this.apiService.getRestaurantById(data.idRestaurant).subscribe({
          next: (restaurantData: any) => {
            this.restaurant = restaurantData;
            console.log('Dados do restaurante recebidos:', this.restaurant);
          }
        });
        this.order = data;
        this.pricebeforeService = data.price - 2.5;
        this.paymentMethod = data.paymentMethod;
      },
      error: (err) => {
        console.error('Error fetching user data:', err);
        this.router.navigate(['/home']);
      }
    })
  }

  openByDocument() {
    const modalElement = document.getElementById("informationModal");

    if (modalElement) {
      const modal = new Modal(modalElement);
      modal.show();
    }
  }
}
