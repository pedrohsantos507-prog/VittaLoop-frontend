import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Funcionario } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class FuncionarioService {
  private http = inject(HttpClient);
  private url = `${API_URL}/funcionarios`;

  listar(): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(this.url);
  }

  criar(funcionario: Omit<Funcionario, 'id'>): Observable<Funcionario> {
    return this.http.post<Funcionario>(this.url, funcionario);
  }

  atualizar(id: number, funcionario: Omit<Funcionario, 'id'>): Observable<Funcionario> {
    return this.http.put<Funcionario>(`${this.url}/${id}`, funcionario);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
