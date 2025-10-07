import { Component } from '@angular/core';
import { NavbarComponent } from '../../navbar/navbar.component';
import { Modal } from 'bootstrap';
import { ApiService } from '../../services/api.service';
import { ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';


@Component({
  selector: 'app-create-order',
  imports: [NavbarComponent, FormsModule],
  templateUrl: './create-order.component.html',
  styleUrl: './create-order.component.css'
})


export class CreateOrderComponent {
  private user: any
  public restaurant: any;
  public cart: any;
  public price = 0;
  public totalPrice = 0;

  public orderErrorMessage: string = '';

  public paymentMethod: string = '';
  public deliveryMethod: string = '';
  public cardNumber: string = '';
  public expiryDate: string = '';
  public cvv: string = '';
  public cardHolder: string = '';

  public deliveryError: boolean = false;
  public paymentError: boolean = false;
  public cardNumberError: boolean = false;
  public expiryDateError: boolean = false;
  public cvvError: boolean = false;
  public cardHolderError: boolean = false;

  public cardNumberErrorMsg: string = '';
  public expiryDateErrorMsg: string = '';
  public cvvErrorMsg: string = '';
  public cardHolderErrorMsg: string = '';

  public auth: boolean;

  @ViewChild(NavbarComponent) navbar!: NavbarComponent;

  constructor(private apiService: ApiService, private router: Router, private location: Location) {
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
    this.apiService.getUser().subscribe({
      next: (data: any) => {
        this.user = data;
        this.getOrderPage(this.user._id);
      }
    });
  }

  getOrderPage(userID: string) {
    if (!userID) {
      console.error('User ID is required to get order page');
      return;
    }
    this.apiService.getOrderPage(userID).subscribe({
      next: (data: any) => {
        this.restaurant = data.restaurant;
        this.cart = data.cart;

        this.cart.items.forEach((element: any) => {
          this.price += element.price;
        });

        this.totalPrice = this.price + 2.5;


      },
      error: (err) => {
        console.error('error loading', err);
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

  finishOrder() {
    this.deliveryError = !this.deliveryMethod;
    this.paymentError = !this.paymentMethod;

    const isCardPayment = this.paymentMethod === "Visa/Mastercard";

    if (isCardPayment) {
      if (!this.cardHolder) {
        this.cardHolderError = true;
        this.cardHolderErrorMsg = 'Nome do titular é obrigatório.';
      } else if (!this.validateCardHolder(this.cardHolder)) {
        this.cardHolderError = true;
        this.cardHolderErrorMsg = 'Nome do titular inválido.';
      } else {
        this.cardHolderError = false;
        this.cardHolderErrorMsg = '';
      }

      if (!this.cardNumber) {
        this.cardNumberError = true;
        this.cardNumberErrorMsg = 'Número do cartão é obrigatório.';
      } else if (!this.validateCardNumber(this.cardNumber)) {
        this.cardNumberError = true;
        this.cardNumberErrorMsg = 'Número do cartão inválido.';
      } else {
        this.cardNumberError = false;
        this.cardNumberErrorMsg = '';
      }

      if (!this.expiryDate) {
        this.expiryDateError = true;
        this.expiryDateErrorMsg = 'Data de validade é obrigatória.';
      } else if (!this.validateExpiryDate(this.expiryDate)) {
        this.expiryDateError = true;
        this.expiryDateErrorMsg = 'Data de validade inválida.';
      } else {
        this.expiryDateError = false;
        this.expiryDateErrorMsg = '';
      }

      if (!this.cvv) {
        this.cvvError = true;
        this.cvvErrorMsg = 'CVV é obrigatório.';
      } else if (!this.validateCVV(this.cvv)) {
        this.cvvError = true;
        this.cvvErrorMsg = 'CVV inválido.';
      } else {
        this.cvvError = false;
        this.cvvErrorMsg = '';
      }

      if (this.cardHolderError || this.cardNumberError || this.expiryDateError || this.cvvError) {
        return;
      }
    }


    if (this.deliveryError || this.paymentError) {
      return;
    }

    const data = {
      idUser: this.user._id,
      idRestaurant: this.cart.idRestaurant,
      items: this.cart.items,
      price: this.totalPrice,
      paymentMethod: this.paymentMethod,
      deliveryMethod: this.deliveryMethod
    };

    this.apiService.finishOrder(data).subscribe({
      next: (res) => {
        this.navbar.removeCart();
        localStorage.setItem('orderSuccess', 'true');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error("Error finishing order:", err);
        if (err.status === 403) {
          this.orderErrorMessage = err.error.error; 
        } else if (err.status === 405) {
          this.orderErrorMessage = err.error.error; 
        } else {
          this.orderErrorMessage = "Error creating order!";
        }
      }
    });
  }

  validateCardNumber(cardNumber: string): boolean {
    cardNumber = cardNumber.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cardNumber)) {
      return false;
    } 

    let sum = 0;
    for (let i = 0; i < 16; i++) {
      let digit = parseInt(cardNumber.charAt(15 - i), 10);
      if (i % 2 === 1) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
    }
    return sum % 10 === 0;
  }

  validateExpiryDate(expiry: string): boolean {
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      return false;
    } 

    const [monthStr, yearStr] = expiry.split('/');
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10) + 2000;

    if (month < 1 || month > 12) {
      return false;
    } 

    const now = new Date();
    const expiryDate = new Date(year, month);
    return expiryDate > now;
  }

  validateCVV(cvv: string): boolean {
    return /^\d{3}$/.test(cvv);
  }

  validateCardHolder(name: string): boolean {
    return /^[A-Za-z]+(\s+[A-Za-z]+)+$/.test(name.trim());
  }

}
