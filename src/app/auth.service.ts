import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

interface AuthUser { id: string; user_metadata?: { role?: string; requested_role?: string }; }
interface AuthResult { access_token?: string; user?: AuthUser; }
export interface RegistrationData {
  name: string; gender: string; role: string; age: number; country: string;
  nationalId: string; email: string; password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = environment.supabaseUrl.replace(/\/$/, '');
  private readonly key = environment.supabasePublishableKey;

  private async call<T>(path: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(this.base + path, {
      ...options,
      headers: { apikey: this.key, 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.msg || body.message || body.error_description || body.error || 'Supabase no pudo completar la solicitud.');
    return body as T;
  }

  async signIn(email: string, password: string, selectedRole?: string): Promise<void> {
    const session = await this.call<AuthResult>('/auth/v1/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email, password })
    });
    if (!session.access_token) throw new Error('Supabase no devolvió una sesión.');
    const accountRole = session.user?.user_metadata?.requested_role || session.user?.user_metadata?.role;
    if (selectedRole && accountRole && accountRole !== selectedRole) {
      throw new Error('Esta cuenta no está registrada con el rol ' + selectedRole + '. Elige el rol asociado a tu cuenta.');
    }
    if (selectedRole && !accountRole) throw new Error('La cuenta todavía no tiene un rol asignado.');
    localStorage.setItem('reservahora_access_token', session.access_token);
  }

  async signUp(data: RegistrationData, photo: File): Promise<boolean> {
    const requestedRole = data.role;
    const auth = await this.call<AuthResult>('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({ email: data.email, password: data.password, data: {
        full_name: data.name, gender: data.gender,
        role: requestedRole === 'administrador' ? 'usuario' : requestedRole,
        requested_role: requestedRole, age: data.age, country: data.country,
        national_id: requestedRole === 'administrador' ? null : data.nationalId
      } })
    });
    if (!auth.user?.id) throw new Error('Supabase no devolvió los datos de la cuenta.');
    if (!auth.access_token) return false;
    const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = auth.user.id + '/' + Date.now() + '-' + safeName;
    const upload = await fetch(this.base + '/storage/v1/object/avatars/' + path, {
      method: 'POST', headers: { apikey: this.key, Authorization: 'Bearer ' + auth.access_token,
        'Content-Type': photo.type, 'x-upsert': 'false' }, body: photo
    });
    const uploadBody = await upload.json().catch(() => ({}));
    if (!upload.ok) throw new Error(uploadBody.message || uploadBody.error || 'No se pudo guardar la foto. Revisa el bucket avatars y sus políticas.');
    await this.call('/auth/v1/user', { method: 'PUT', headers: { Authorization: 'Bearer ' + auth.access_token },
      body: JSON.stringify({ data: { avatar_path: path } }) });
    localStorage.setItem('reservahora_access_token', auth.access_token);
    return true;
  }
}
