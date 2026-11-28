import { Component, OnInit, AfterViewInit, ViewChildren, QueryList } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { MatCardContent, MatCardHeader, MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { HuespedService } from '../../services/huesped-service';
import { MenuComponent } from '../../menu/menu.component';


@Component({
    selector: 'app-reporte-huesped',
    standalone: true,
    imports: [
        CommonModule,
        MatToolbarModule,
        BaseChartDirective,
        MenuComponent,
        MatCardHeader,
        MatCardContent,
        MatCardModule
    ],
    templateUrl: './reporte-huesped.html',
    styleUrls: ['./reporte-huesped.css']
})
export class ReporteHuesped implements OnInit, AfterViewInit {

    // Usar ViewChildren para capturar todos los gráficos
    @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;

    // Variables para controlar si hay datos
    hasTipoData: boolean = false;
    hasEstadoData: boolean = false;
    hasNacionalidadData: boolean = false;

    constructor(private service: HuespedService) {}

    ngOnInit() {
        this.cargarTipo();
        this.cargarEstado();
        this.cargarNacionalidad();
    }

    ngAfterViewInit() {
        // Forzar actualización de los gráficos después de que la vista se renderice
        setTimeout(() => {
            this.updateCharts();
        }, 500);

        // También forzar actualización cuando cambie el tamaño de la ventana
        if (typeof window !== 'undefined') {
            window.addEventListener('resize', () => {
                this.updateCharts();
            });
        }
    }

    // Método para actualizar todos los gráficos
    updateCharts() {
        if (this.charts) {
            this.charts.forEach(chart => {
                if (chart && chart.chart) {
                    chart.chart.update();
                }
            });
        }
    }

    // GRÁFICO 1: BARRAS - HUÉSPEDES POR TIPO
    barTipoData: ChartConfiguration<'bar'>['data'] = {
        labels: [],
        datasets: [{
            data: [],
            label: 'Huéspedes por Tipo',
            backgroundColor: 'rgba(54, 162, 235, 0.7)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
        }]
    };

    barOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: { size: 13 }
                }
            },
            title: {
                display: true,
                text: 'Huéspedes por Tipo',
                font: { size: 16, weight: 'bold' }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    stepSize: 1
                }
            }
        }
    };

    // GRÁFICO 2: PIE - HUÉSPEDES POR ESTADO
    pieEstadoData: ChartConfiguration<'pie'>['data'] = {
        labels: [],
        datasets: [{
            data: [],
            label: 'Huéspedes por Estado',
            backgroundColor: [
                'rgba(75, 192, 192, 0.8)',
                'rgba(255, 99, 132, 0.8)'
            ],
            borderColor: [
                'rgba(75, 192, 192, 1)',
                'rgba(255, 99, 132, 1)'
            ],
            borderWidth: 2
        }]
    };

    pieOptions: ChartOptions<'pie'> = {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: { size: 13 }
                }
            },
            title: {
                display: true,
                text: 'Distribución por Estado',
                font: { size: 16, weight: 'bold' }
            }
        }
    };

    // GRÁFICO 3: BARRA HORIZONTAL - HUÉSPEDES POR NACIONALIDAD
    barNacionalidadData: ChartConfiguration<'bar'>['data'] = {
        labels: [],
        datasets: [{
            data: [],
            label: 'Cantidad por Nacionalidad',
            backgroundColor: 'rgba(153, 102, 255, 0.7)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1
        }]
    };

    horizontalBarOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: true,
        indexAxis: 'y',
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: { size: 13 }
                }
            },
            title: {
                display: true,
                text: 'Cantidad por Nacionalidad',
                font: { size: 16, weight: 'bold' }
            }
        },
        scales: {
            x: {
                beginAtZero: true,
                ticks: {
                    stepSize: 1
                }
            }
        }
    };

    // MÉTODOS PARA CARGAR DATOS
    cargarTipo() {
        this.service.cantidadPorTipo().subscribe({
            next: (data) => {
                if (data && data.length > 0) {
                    this.barTipoData.labels = data.map(item => item.tipo);
                    this.barTipoData.datasets[0].data = data.map(item => item.cantidad);
                    this.hasTipoData = true;
                }
                setTimeout(() => this.updateCharts(), 100);
            },
            error: (error) => {
                console.error('Error al cargar datos por tipo:', error);
            }
        });
    }

    cargarEstado() {
        this.service.cantidadPorEstado().subscribe({
            next: (data) => {
                if (data && data.length > 0) {
                    this.pieEstadoData.labels = data.map(item => item.estado);
                    this.pieEstadoData.datasets[0].data = data.map(item => item.cantidad);
                    this.hasEstadoData = true;
                }
                setTimeout(() => this.updateCharts(), 100);
            },
            error: (error) => {
                console.error('Error al cargar datos por estado:', error);
            }
        });
    }

    cargarNacionalidad() {
        this.service.cantidadPorNacionalidad().subscribe({
            next: (data) => {
                if (data && data.length > 0) {
                    this.barNacionalidadData.labels = data.map(item => item.nacionalidad);
                    this.barNacionalidadData.datasets[0].data = data.map(item => item.cantidad);
                    this.hasNacionalidadData = true;
                }
                setTimeout(() => this.updateCharts(), 100);
            },
            error: (error) => {
                console.error('Error al cargar datos por nacionalidad:', error);
            }
        });
    }
}
