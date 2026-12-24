import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegistroSobra } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class SobraService {
  private http = inject(HttpClient);
  private url = `${API_URL}/sobras`;

  listar(): Observable<RegistroSobra[]> {
    return this.http.get<RegistroSobra[]>(this.url);
  }

  criar(registro: Omit<RegistroSobra, 'id'>): Observable<RegistroSobra> {
    return this.http.post<RegistroSobra>(this.url, registro);
  }

  atualizar(id: number, registro: Omit<RegistroSobra, 'id'>): Observable<RegistroSobra> {
    return this.http.put<RegistroSobra>(`${this.url}/${id}`, registro);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
