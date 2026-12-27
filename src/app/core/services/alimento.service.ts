import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Alimento } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class AlimentoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/alimentos`;

  listar(): Observable<Alimento[]> {
    return this.http.get<Alimento[]>(this.url);
  }

  listarInativos(): Observable<Alimento[]> {
    return this.http.get<Alimento[]>(this.url + '/inativos');
  }

  reativar(id: number): Observable<Alimento> {
    return this.http.put<Alimento>(this.url + '/' + id + '/reativar', {});
  }

  criar(alimento: Omit<Alimento, 'id'>): Observable<Alimento> {
    return this.http.post<Alimento>(this.url, alimento);
  }

  atualizar(id: number, alimento: Omit<Alimento, 'id'>): Observable<Alimento> {
    return this.http.put<Alimento>(`${this.url}/${id}`, alimento);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
