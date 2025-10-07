import { Component, inject, Inject } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { ApiService } from '../services/api.service';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogModule,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { DialogChangePasswordDialogComponent } from './change-password-dialog/change-password-dialog.component';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  imports: [NavbarComponent, MatButtonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  public user: any;
  readonly dialog = inject(MatDialog);

  public newFields = {
    email: '',
    phoneNumber: '',
    address: '',
  };

  openDialog(
    enterAnimationDuration: string,
    exitAnimationDuration: string
  ): void {
    this.dialog.open(DialogAnimationsExampleDialog, {
      width: '250px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: { user: this.user },
    });
  }

  openDialogPassword(): void {
    this.dialog.open(DialogChangePasswordDialogComponent, {
      width: '300px',
      data: { user: this.user },
    });
  }

  constructor(private apiService: ApiService, private location: Location) {}

  ngOnInit() {
    this.apiService.getUser().subscribe((user) => {
      this.user = user;
      this.newFields = {
        email: this.user.email,
        phoneNumber: this.user.phoneNumber,
        address: this.user.address,
      };
    });
  }

  goBack(): void {
    this.location.back();
  }

  save(): void {
    this.apiService.updateUser(this.user._id, this.newFields).subscribe({
      next: (response) => {
        console.log('User updated successfully', response);
        window.location.reload();
      },
      error: (error) => {
        console.error('Error updating user:', error);
        alert('Error updating user. Please try again later.');
        window.location.reload();
      },
    });
  }
}

@Component({
  selector: 'dialog-animations-example-dialog',
  templateUrl: 'modal.html',
  imports: [
    MatButtonModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogTitle,
    MatDialogContent,
    MatDialogModule,
  ],
})
export class DialogAnimationsExampleDialog {
  readonly dialogRef = inject(MatDialogRef<DialogAnimationsExampleDialog>);

  constructor(
    private apiService: ApiService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  deleteAccount() {
    this.apiService.deleteUser(this.data.user._id).subscribe({
      next: () => {
        localStorage.removeItem('currentUser');
        console.log('User deleted successfully');
        window.location.href = '/home';
      },
      error: (error) => {
        console.error('Error deleting user:', error);
      },
    });
  }
}
