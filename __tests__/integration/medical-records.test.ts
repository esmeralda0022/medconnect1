import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/medical-records/route';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import * as auth from '@/lib/auth';

vi.mock('@/lib/db', () => ({
  db: {
    doctorProfile: {
      findUnique: vi.fn(),
    },
    appointment: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock('@/lib/auth', () => ({
  getAuthUserFromRequest: vi.fn(),
}));

describe('Medical Records API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 403 if user is not a doctor', async () => {
    vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({
      userId: 'user123',
      role: 'PATIENT',
    } as any);

    const req = new NextRequest('http://localhost:3000/api/medical-records', {
      method: 'POST',
      body: JSON.stringify({ appointmentId: 'app1', diagnosis: 'Flu' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it('should return 404 if doctor profile is not found', async () => {
    vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({
      userId: 'docUser1',
      role: 'DOCTOR',
    } as any);
    
    vi.mocked(db.doctorProfile.findUnique).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/medical-records', {
      method: 'POST',
      body: JSON.stringify({ appointmentId: 'app1', diagnosis: 'Flu' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(404);
  });

  it('should successfully create a medical record and complete the appointment', async () => {
    vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({
      userId: 'docUser1',
      role: 'DOCTOR',
    } as any);

    vi.mocked(db.doctorProfile.findUnique).mockResolvedValue({ id: 'doc1' } as any);
    vi.mocked(db.appointment.findUnique).mockResolvedValue({
      id: 'app1',
      doctorId: 'doc1',
      patientId: 'pat1',
    } as any);

    const mockRecord = { id: 'rec1', diagnosis: 'Flu' };
    
    vi.mocked(db.$transaction).mockImplementation(async (callback: any) => {
      return await callback({
        medicalRecord: { upsert: vi.fn().mockResolvedValue(mockRecord) },
        appointment: { update: vi.fn().mockResolvedValue(true) },
      });
    });

    const req = new NextRequest('http://localhost:3000/api/medical-records', {
      method: 'POST',
      body: JSON.stringify({ 
        appointmentId: 'app1', 
        diagnosis: 'Flu', 
        medications: [{ name: 'Paracetamol', dosage: '500mg', frequency: '1-0-1', duration: '3 days' }] 
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.data).toEqual(mockRecord);
  });
});
