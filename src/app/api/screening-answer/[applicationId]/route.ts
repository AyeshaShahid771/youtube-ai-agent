import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { applicationId: string } }
) {
  try {
    const { applicationId } = params;
    const formData = await request.formData();
    
    const response = await fetch(`${process.env.BACKEND_API_URL}/screening-answer/${applicationId}`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { detail: errorData.detail || 'Failed to submit answer' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error submitting screening answer:', error);
    return NextResponse.json(
      { detail: 'Failed to submit answer' },
      { status: 500 }
    );
  }
}
