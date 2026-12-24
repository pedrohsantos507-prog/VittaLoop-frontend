import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegistroProducao } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class ProducaoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/producao`;

  listar(): Observable<RegistroProducao[]> {
    return this.http.get<RegistroProducao[]>(this.url);
  }

  criar(registro: Omit<RegistroProducao, 'id'>): Observable<RegistroProducao> {
    return this.http.post<RegistroProducao>(this.url, registro);
  }

  atualizar(id: number, registro: Omit<RegistroProducao, 'id'>): Observable<RegistroProducao> {
    return this.http.put<RegistroProducao>(`${this.url}/${id}`, registro);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
