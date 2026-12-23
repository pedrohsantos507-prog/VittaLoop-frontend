import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegistroVenda } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class VendaService {
  private http = inject(HttpClient);
  private url = `${API_URL}/vendas`;

  listar(): Observable<RegistroVenda[]> {
    return this.http.get<RegistroVenda[]>(this.url);
  }

  criar(registro: Omit<RegistroVenda, 'id'>): Observable<RegistroVenda> {
    return this.http.post<RegistroVenda>(this.url, registro);
  }

  atualizar(id: number, registro: Omit<RegistroVenda, 'id'>): Observable<RegistroVenda> {
    return this.http.put<RegistroVenda>(`${this.url}/${id}`, registro);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
