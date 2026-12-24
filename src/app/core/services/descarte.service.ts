import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegistroDescarte } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class DescarteService {
  private http = inject(HttpClient);
  private url = `${API_URL}/descartes`;

  listar(): Observable<RegistroDescarte[]> {
    return this.http.get<RegistroDescarte[]>(this.url);
  }

  criar(registro: Omit<RegistroDescarte, 'id'>): Observable<RegistroDescarte> {
    return this.http.post<RegistroDescarte>(this.url, registro);
  }

  atualizar(id: number, registro: Omit<RegistroDescarte, 'id'>): Observable<RegistroDescarte> {
    return this.http.put<RegistroDescarte>(`${this.url}/${id}`, registro);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
