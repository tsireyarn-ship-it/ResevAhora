import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({ selector: 'app-choose', templateUrl: './choose.page.html', styleUrls: ['./choose.page.scss'], standalone: false })
export class ChoosePage {
  step = 1;
  gender = '';
  role = '';

  constructor(private router: Router) {}

  selectGender(value: string): void { this.gender = this.gender === value ? '' : value; }
  selectRole(value: string): void { this.role = this.role === value ? '' : value; }
  continueGender(): void { if (this.gender) this.step = 2; }
  back(): void { if (this.step > 1) this.step--; }

  continueRole(): void {
    if (!this.role) return;
    sessionStorage.setItem('reservahora_gender', this.gender);
    sessionStorage.setItem('reservahora_role', this.role);
    void this.router.navigateByUrl('/auth/' + this.role);
  }
}
