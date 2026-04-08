import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VehicleService } from '../../services/vehicle.service';
import { NotificationService } from '../../services/notification.service';
import { Vehicle, VehiclePayload, PaginatedResponse } from '../../models/vehicle.model';
import { VehicleFormComponent } from '../../components/vehicle-form/vehicle-form.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, VehicleFormComponent, ConfirmDialogComponent],
  template: `
    <div class="page">
      <header class="page__header">
        <div class="page__title-group">
          <h1 class="page__title">Veículos</h1>
          <span class="page__count">{{ total }} registros</span>
        </div>
        <button class="btn btn--primary" (click)="openForm()">
          <span class="btn__icon">+</span> Novo Veículo
        </button>
      </header>

      @if (loading && vehicles.length === 0) {
        <div class="loading">
          <div class="loading__spinner"></div>
          <span>Carregando veículos...</span>
        </div>
      } @else if (vehicles.length === 0) {
        <div class="empty">
          <div class="empty__icon">🚗</div>
          <p class="empty__text">Nenhum veículo cadastrado</p>
          <button class="btn btn--primary" (click)="openForm()">Cadastrar primeiro veículo</button>
        </div>
      } @else {
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Placa</th>
                <th>Marca / Modelo</th>
                <th>Ano</th>
                <th>Chassi</th>
                <th>Renavam</th>
                <th class="table__th--actions">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (v of vehicles; track v.id; let i = $index) {
                <tr class="table__row" [style.animation-delay]="(i * 30) + 'ms'">
                  <td class="table__cell--placa">{{ v.placa }}</td>
                  <td>
                    <span class="table__marca">{{ v.marca }}</span>
                    <span class="table__modelo">{{ v.modelo }}</span>
                  </td>
                  <td class="table__cell--ano">{{ v.ano }}</td>
                  <td class="table__cell--mono">{{ v.chassi }}</td>
                  <td class="table__cell--mono">{{ v.renavam }}</td>
                  <td class="table__cell--actions">
                    <button class="action-btn action-btn--edit" (click)="openForm(v)" title="Editar">
                      ✎
                    </button>
                    <button class="action-btn action-btn--delete" (click)="confirmDelete(v)" title="Excluir">
                      ✕
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (totalPages > 1) {
          <div class="pagination">
            <button class="pagination__btn" [disabled]="page === 1" (click)="goToPage(page - 1)">
              ‹ Anterior
            </button>
            <div class="pagination__info">
              <span class="pagination__current">{{ page }}</span>
              <span class="pagination__sep">/</span>
              <span class="pagination__total">{{ totalPages }}</span>
            </div>
            <button class="pagination__btn" [disabled]="page === totalPages" (click)="goToPage(page + 1)">
              Próximo ›
            </button>
          </div>
        }
      }
    </div>

    <app-vehicle-form
      [visible]="formVisible"
      [vehicle]="editingVehicle"
      (saved)="onFormSaved($event)"
      (cancelled)="formVisible = false">
    </app-vehicle-form>

    <app-confirm-dialog
      [visible]="deleteDialogVisible"
      title="Excluir Veículo"
      [message]="'Deseja excluir o veículo ' + (deletingVehicle?.placa || '') + '? Esta ação não pode ser desfeita.'"
      (confirmed)="onDeleteConfirmed()"
      (cancelled)="deleteDialogVisible = false">
    </app-confirm-dialog>
  `,
  styles: [`
    .page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 24px;
    }
    .page__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }
    .page__title {
      font-family: 'Space Mono', monospace;
      font-size: 1.8rem;
      color: #e8ecf1;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .page__count {
      font-family: 'Outfit', sans-serif;
      font-size: 0.85rem;
      color: #4a5568;
      margin-top: 4px;
      display: block;
    }
    .btn {
      font-family: 'Space Mono', monospace;
      font-size: 0.8rem;
      padding: 10px 20px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn__icon {
      font-size: 1.1rem;
      line-height: 1;
    }
    .btn--primary {
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #f59e0b;
    }
    .btn--primary:hover {
      background: rgba(245, 158, 11, 0.25);
      color: #fbbf24;
      box-shadow: 0 0 20px rgba(245, 158, 11, 0.1);
    }

    /* Loading */
    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 80px 0;
      color: #4a5568;
      font-family: 'Outfit', sans-serif;
    }
    .loading__spinner {
      width: 32px;
      height: 32px;
      border: 2px solid #1e2433;
      border-top-color: #f59e0b;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Empty state */
    .empty {
      text-align: center;
      padding: 80px 0;
    }
    .empty__icon { font-size: 3rem; margin-bottom: 16px; }
    .empty__text {
      font-family: 'Outfit', sans-serif;
      color: #4a5568;
      margin-bottom: 24px;
    }

    /* Table */
    .table-container {
      border: 1px solid #1e2433;
      border-radius: 12px;
      overflow: hidden;
      background: #12151d;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
    }
    .table th {
      font-family: 'Space Mono', monospace;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #4a5568;
      text-align: left;
      padding: 14px 20px;
      background: #0d0f14;
      border-bottom: 1px solid #1e2433;
    }
    .table__th--actions { text-align: right; }
    .table__row {
      animation: fadeInRow 0.3s ease both;
    }
    .table__row:hover {
      background: rgba(245, 158, 11, 0.03);
    }
    .table td {
      padding: 14px 20px;
      border-bottom: 1px solid #13161e;
      font-family: 'Outfit', sans-serif;
      font-size: 0.9rem;
      color: #c5cbd6;
    }
    .table__cell--placa {
      font-family: 'Space Mono', monospace;
      font-weight: 700;
      color: #f59e0b;
      letter-spacing: 0.08em;
      font-size: 0.95rem;
    }
    .table__marca {
      color: #8b95a5;
      font-size: 0.8rem;
    }
    .table__modelo {
      display: block;
      color: #e8ecf1;
      font-weight: 500;
    }
    .table__cell--ano {
      font-family: 'Space Mono', monospace;
      color: #8b95a5;
    }
    .table__cell--mono {
      font-family: 'Space Mono', monospace;
      font-size: 0.78rem;
      color: #5a6577;
      letter-spacing: 0.03em;
    }
    .table__cell--actions {
      text-align: right;
      white-space: nowrap;
    }
    .action-btn {
      background: none;
      border: 1px solid transparent;
      color: #4a5568;
      font-size: 1rem;
      cursor: pointer;
      padding: 6px 8px;
      border-radius: 4px;
      transition: all 0.2s ease;
    }
    .action-btn--edit:hover {
      color: #f59e0b;
      background: rgba(245, 158, 11, 0.08);
      border-color: rgba(245, 158, 11, 0.15);
    }
    .action-btn--delete:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.08);
      border-color: rgba(239, 68, 68, 0.15);
    }

    /* Pagination */
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      margin-top: 24px;
      padding: 16px 0;
    }
    .pagination__btn {
      font-family: 'Space Mono', monospace;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: transparent;
      border: 1px solid #1e2433;
      color: #8b95a5;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .pagination__btn:hover:not(:disabled) {
      border-color: #f59e0b;
      color: #f59e0b;
    }
    .pagination__btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .pagination__info {
      font-family: 'Space Mono', monospace;
      color: #4a5568;
      font-size: 0.85rem;
    }
    .pagination__current { color: #f59e0b; font-weight: 700; }
    .pagination__sep { margin: 0 4px; }
    @keyframes fadeInRow {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 768px) {
      .page { padding: 20px 16px; }
      .page__header { flex-direction: column; gap: 16px; align-items: flex-start; }
      .table-container { overflow-x: auto; }
      .table th, .table td { padding: 10px 12px; font-size: 0.8rem; }
      .table__cell--mono { display: none; }
    }
  `]
})
export class VehiclesComponent implements OnInit {
  vehicles: Vehicle[] = [];
  loading = false;
  page = 1;
  limit = 10;
  total = 0;
  totalPages = 0;

  formVisible = false;
  editingVehicle: Vehicle | null = null;

  deleteDialogVisible = false;
  deletingVehicle: Vehicle | null = null;

  constructor(
    private vehicleService: VehicleService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    this.loadVehicles();
  }

  loadVehicles() {
    this.loading = true;
    this.vehicleService.getAll(this.page, this.limit).subscribe({
      next: (res: PaginatedResponse) => {
        this.vehicles = res.data;
        this.total = res.total;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => {
        this.notificationService.error('Erro ao carregar veículos');
        this.loading = false;
      },
    });
  }

  goToPage(p: number) {
    this.page = p;
    this.loadVehicles();
  }

  openForm(vehicle?: Vehicle) {
    this.editingVehicle = vehicle || null;
    this.formVisible = true;
  }

  onFormSaved(payload: VehiclePayload) {
    if (this.editingVehicle) {
      this.vehicleService.update(this.editingVehicle.id, payload).subscribe({
        next: () => {
          this.formVisible = false;
          this.notificationService.success('Veículo atualizado com sucesso');
          this.loadVehicles();
        },
        error: () => {
          this.notificationService.error('Erro ao atualizar veículo');
          this.formVisible = false;
        },
      });
    } else {
      this.vehicleService.create(payload).subscribe({
        next: () => {
          this.formVisible = false;
          this.notificationService.success('Veículo cadastrado com sucesso');
          this.loadVehicles();
        },
        error: () => {
          this.notificationService.error('Erro ao cadastrar veículo');
          this.formVisible = false;
        },
      });
    }
  }

  confirmDelete(vehicle: Vehicle) {
    this.deletingVehicle = vehicle;
    this.deleteDialogVisible = true;
  }

  onDeleteConfirmed() {
    if (!this.deletingVehicle) return;
    this.vehicleService.delete(this.deletingVehicle.id).subscribe({
      next: () => {
        this.deleteDialogVisible = false;
        this.notificationService.success('Veículo excluído com sucesso');
        this.loadVehicles();
      },
      error: () => {
        this.deleteDialogVisible = false;
        this.notificationService.error('Erro ao excluir veículo');
      },
    });
  }
}
