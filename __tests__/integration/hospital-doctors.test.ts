import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '@/app/api/hospital/doctors/route';
import { POST as POST_INVITE } from '@/app/api/hospital/doctors/invite/route';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import * as auth from '@/lib/auth';

vi.mock('@/lib/db', () => ({
  db: {
    hospitalProfile: {
      findUnique: vi.fn(),
    },
    doctorProfile: {
      findMany: vi.fn(),
      update: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    appointment: {
      count: vi.fn(),
    },
  },
}));

vi.mock('@/lib/auth', () => ({
  getAuthUserFromRequest: vi.fn(),
}));

describe('Hospital Doctors APIs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/hospital/doctors', () => {
    it('should return 403 if user is not a hospital', async () => {
      vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({ role: 'PATIENT' } as any);
      
      const req = new NextRequest('http://localhost:3000/api/hospital/doctors');
      const res = await GET(req);
      
      expect(res.status).toBe(403);
    });

    it('should fetch doctors and enrich with appointment counts', async () => {
      vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({ role: 'HOSPITAL', userId: 'h1' } as any);
      vi.mocked(db.hospitalProfile.findUnique).mockResolvedValue({ id: 'hosp1' } as any);
      
      const mockDoctors = [
        { id: 'doc1', user: { name: 'Dr. John' } }
      ];
      vi.mocked(db.doctorProfile.findMany).mockResolvedValue(mockDoctors as any);
      vi.mocked(db.appointment.count).mockResolvedValue(5);

      const req = new NextRequest('http://localhost:3000/api/hospital/doctors');
      const res = await GET(req);
      const json = await res.json();
      
      expect(res.status).toBe(200);
      expect(json.data[0].totalAppointments).toBe(5);
    });
  });

  describe('POST /api/hospital/doctors/invite', () => {
    it('should affiliate a doctor successfully', async () => {
      vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({ role: 'HOSPITAL', userId: 'h1' } as any);
      vi.mocked(db.hospitalProfile.findUnique).mockResolvedValue({ id: 'hosp1' } as any);
      
      vi.mocked(db.user.findUnique).mockResolvedValue({
        id: 'u1',
        doctorProfile: { id: 'doc1' }
      } as any);

      vi.mocked(db.doctorProfile.update).mockResolvedValue({ id: 'doc1', hospitalId: 'hosp1' } as any);

      const req = new NextRequest('http://localhost:3000/api/hospital/doctors/invite', {
        method: 'POST',
        body: JSON.stringify({ email: 'doctor@example.com' }),
      });
      const res = await POST_INVITE(req);
      const json = await res.json();
      
      expect(res.status).toBe(200);
      expect(json.message).toContain('successfully');
    });

    it('should return 404 if doctor not found by email', async () => {
      vi.mocked(auth.getAuthUserFromRequest).mockReturnValue({ role: 'HOSPITAL', userId: 'h1' } as any);
      vi.mocked(db.hospitalProfile.findUnique).mockResolvedValue({ id: 'hosp1' } as any);
      
      vi.mocked(db.user.findUnique).mockResolvedValue(null);

      const req = new NextRequest('http://localhost:3000/api/hospital/doctors/invite', {
        method: 'POST',
        body: JSON.stringify({ email: 'unknown@example.com' }),
      });
      const res = await POST_INVITE(req);
      
      expect(res.status).toBe(404);
    });
  });
});
