import { Component } from '@angular/core';
import { OrderServiceService } from '../services/orders.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { DatePipe } from '@angular/common';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PageEvent } from '@angular/material/paginator';
import { NavbarComponent } from '../navbar/navbar.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-orders',
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatPaginatorModule,
    NavbarComponent,
  ],
  templateUrl: './user-orders.component.html',
  styleUrl: './user-orders.component.css',
})
export class UserOrdersComponent {
  orders: any[] = [];
  restaurants: any[] = [];
  pageOrders: any[] = [];
  pageSize: number = 5;
  currentPage: number = 0;
  selectedRestaurant: string = 'all';
  selectedTimeLine: string = 'all';
  stateDefaultPaidState: string = 'All';
  paidState: string[] = ['All', 'Paid', 'Not Paid', 'Cancelled'];
  orderStates: string[] = ['Recent', 'Oldest'];
  stateOfOrder: string = this.orderStates[0];
  fromDate?: Date;
  toDate?: Date;
  selectedState: string = 'Recent';

  constructor(private orderService: OrderServiceService, private router: Router) {}

  viewOrderDetails(orderId: number) {
    this.router.navigate(['/orderView', orderId]);
  }

  async ngOnInit() {
    this.orderService.getRestaurants().subscribe({
      next: (value) => {
        for (const v of value) {
          console.log('Restaurant:', v);
          let data = {
            id: v._id || v.id,
            name: v.name,
          };
          this.restaurants.push(data);
        }
      },
      error: (error) => {
        console.error('Error fetching restaurants:', error);
        alert('Error fetching restaurants: ' + error.message);
      },
    });
    this.fetchOrders();
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.updatePagedOrders();
  }

  updatePagedOrders() {
    const start = this.currentPage * this.pageSize;
    console.log('Start:', start);
    const end = start + this.pageSize;
    console.log('End:', end);
    this.pageOrders = this.orders.slice(start, end);
  }

  onStatePaidRequestChange(newValue: string) {
    this.stateDefaultPaidState = newValue;
    setTimeout(() => {
      if (!this.stateDefaultPaidState) {
        this.stateDefaultPaidState = 'All';
      }
      this.fetchOrders();
    });
  }

  onTimeLineChange() {
    if (this.selectedTimeLine == 'all') {
      this.fromDate = undefined;
      this.toDate = undefined;
    } else if (this.selectedTimeLine == '7') {
      const today = new Date();
      this.fromDate = new Date(today.setDate(today.getDate() - 7));
      this.toDate = new Date();
    } else if (this.selectedTimeLine == '30') {
      const today = new Date();
      this.fromDate = new Date(today.setDate(today.getDate() - 30));
      this.toDate = new Date();
    } else if (this.selectedTimeLine == '60') {
      const today = new Date();
      this.fromDate = new Date(today.setMonth(today.getDate() - 60));
      this.toDate = new Date();
    }
    this.fromDate = this.fromDate ? new Date(this.fromDate) : undefined;

    if (this.selectedTimeLine !== 'personalized') {
      this.fetchOrders();
    }
  }

  onDateChange() {
    const datePipe = new DatePipe('en-US');

    if (this.fromDate && this.toDate) {
      this.fromDate = new Date(this.fromDate);
      this.toDate = new Date(this.toDate);
      this.fetchOrders();
    }
  }

  fetchOrders() {
    this.orderService
      .getOrders(
        this.selectedRestaurant,
        this.selectedState,
        this.stateDefaultPaidState,
        this.fromDate,
        this.toDate
      )
      .subscribe((value) => {
        console.log('Fetched orders:', value);
        if (value.error) {
          console.error('Error fetching orders:', value.error);
          return;
        }
        this.orders = [...value];
        this.updatePagedOrders();
      });
  }

  onRestaurantChange() {
    this.fetchOrders();
  }

  updateOrder(orderId: number) {
    let order = this.orders.find((order) => order._id == orderId);

    this.orderService.cancelOrder(orderId, order?.date).subscribe({
      next: () => {
        console.log('Order cancelled successfully');
        this.fetchOrders();
      },
      error: (error) => {
        console.error('Error deleting order:', error);
        alert('Error deleting order: ' + error.message);
      },
    });
  }

  canCancelOrder(orderDate: string): boolean {
    return this.orderService.canCancelOrder(orderDate);
  }

  onChipChange(newValue: string) {
    this.selectedState = newValue;

    setTimeout(() => {
      if (!this.selectedState) {
        this.selectedState = 'Recent';
      }
      this.fetchOrders();
    });
  }
}
