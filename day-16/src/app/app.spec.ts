import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App (Day 16 Forms & HTTP)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads tasks via HttpClient on init and renders list', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush({
      data: [
        {
          id: 101,
          title: 'Loaded from mock HttpClient',
          description: '',
          priority: 'High',
          status: 'In Progress',
          assignee: 'Bhushan Bade',
          dueDate: '2026-12-20'
        }
      ],
      total: 1
    });

    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.task-row h3')?.textContent).toContain('Loaded from mock HttpClient');
  });
});
