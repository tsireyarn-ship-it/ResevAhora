import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({ selector: 'app-home', templateUrl: 'home.page.html', styleUrls: ['home.page.scss'], standalone: false })
export class HomePage {
  role = '';
  gender = '';
  isRegister = false;
  name = '';
  age: number | null = null;
  country = '';
  nationalId = '';
  email = '';
  password = '';
  photo: File | null = null;
  photoUrl = '';
  busy = false;
  message = '';
  isError = false;

  constructor(private auth: AuthService, private router: Router, route: ActivatedRoute) {
    this.role = route.snapshot.paramMap.get('role') || sessionStorage.getItem('reservahora_role') || '';
    this.gender = sessionStorage.getItem('reservahora_gender') || '';
    if (!['usuario', 'limpieza', 'trabajador', 'administrador'].includes(this.role)) void this.router.navigateByUrl('/choose');
  }

  get roleLabel(): string { return ({ usuario: 'Usuario', limpieza: 'Limpieza', trabajador: 'Trabajador', administrador: 'Administrador' } as Record<string, string>)[this.role] || 'Cuenta'; }
  get needsId(): boolean { return this.role !== 'administrador'; }

  chooseMode(register: boolean): void { this.isRegister = register; this.message = ''; }

  onPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    this.photo = file;
    this.photoUrl = URL.createObjectURL(file);
  }

  private validId(value: string): boolean {
    const digits = value.replace(/\D/g, '');
    if (!/^\d{10}$/.test(digits) || /^([0-9])\1{9}$/.test(digits)) return false;
    const province = Number(digits.slice(0, 2));
    if (province < 1 || province > 24 || Number(digits[2]) > 6) return false;
    const sum = digits.slice(0, 9).split('').reduce((total, char, index) => {
      if (index % 2 === 1) return total + Number(char);
      const doubled = Number(char) * 2;
      return total + (doubled > 9 ? doubled - 9 : doubled);
    }, 0);
    return (10 - sum % 10) % 10 === Number(digits[9]);
  }

  async submit(): Promise<void> {
    this.busy = true;
    this.message = '';
    try {
      if (this.isRegister) {
        if (!this.photo) throw new Error('Agrega una imagen de perfil para continuar.');
        if (!this.age || this.age < 18 || this.age > 120) throw new Error('Ingresa una edad válida (18 a 120 años).');
        if (this.needsId && !this.validId(this.nationalId)) throw new Error('La cédula debe ser válida (10 dígitos).');
        const created = await this.auth.signUp({ name: this.name.trim(), gender: this.gender, role: this.role, age: Number(this.age), country: this.country.trim(), nationalId: this.nationalId.trim(), email: this.email.trim(), password: this.password }, this.photo);
        this.isError = false;
        this.message = created ? 'Cuenta creada y foto guardada. Ya puedes iniciar sesión.' : 'Cuenta creada. Confirma tu correo y luego inicia sesión.';
        this.isRegister = false;
      } else {
        await this.auth.signIn(this.email.trim(), this.password, this.role);
        this.isError = false;
        this.message = 'Sesión iniciada correctamente.';
      }
    } catch (error) {
      this.isError = true;
      this.message = error instanceof Error ? error.message : 'No se pudo completar la solicitud.';
    } finally { this.busy = false; }
  }

  changeAccount(): void { void this.router.navigateByUrl('/choose'); }
}
