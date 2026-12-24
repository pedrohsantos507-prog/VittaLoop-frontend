import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Convite } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class ConviteService {
  private http = inject(HttpClient);
  private url = `${API_URL}/convites`;

  listar(): Observable<Convite[]> {
    return this.http.get<Convite[]>(this.url);
  }

  // Envia só e-mail e cargo; o status e a data quem define é a API
  criar(convite: Pick<Convite, 'email' | 'cargo'>): Observable<Convite> {
    return this.http.post<Convite>(this.url, convite);
  }

  // Cancela (remove) um convite
  cancelar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
