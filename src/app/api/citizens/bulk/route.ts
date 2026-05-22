import { NextResponse } from 'next/server';
import { saveCitizens } from '@/lib/db';
import { Citizen } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'Expected an array of citizens' }, { status: 400 });
    }

    const newCitizens: Citizen[] = body.map((c: any, index: number) => ({
      id: `c${Date.now()}-${index}`,
      name: c.name || 'Unknown',
      email: c.email || '',
      phone: c.phone || '',
      location: c.location || '',
      registeredAt: new Date().toISOString(),
      status: 'Active',
    }));

    // Filter out rows that are completely empty
    const validCitizens = newCitizens.filter(c => c.name !== 'Unknown' || c.email);

    if (validCitizens.length > 0) {
      saveCitizens(validCitizens);
    }

    return NextResponse.json({ message: `Successfully added ${validCitizens.length} citizens.`, count: validCitizens.length }, { status: 201 });
  } catch (error) {
    console.error('Failed to bulk create citizens:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
