import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthRestServiceService } from '../../services/auth-rest-service.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent implements OnInit {
  name: string;
  email: string;
  password: string;
  registerErrorMsg: string = '';

  constructor(
    private router: Router,
    private authService: AuthRestServiceService
  ) {
    this.name = '';
    this.email = '';
    this.password = '';
  }

  ngOnInit(): void { }

  register(): void {
    this.authService.register(this.name, this.email, this.password).subscribe({
      next: (user: any) => {
        if (user?.token) {
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.router.navigate(['/login']);
        } 
      },
      error: (err) => {
        if (err.status === 403) {
          this.registerErrorMsg = err.error.error;
        } else {
          this.registerErrorMsg = "Error Register!";
        }
      }
    });
  }

}
