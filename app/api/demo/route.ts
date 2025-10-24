import { NextRequest, NextResponse } from 'next/server';

// GET method
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'GET request successful',
    method: 'GET',
    timestamp: new Date().toISOString()
  }, { status: 200 });
}

// POST method
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    return NextResponse.json({
      message: 'POST request successful',
      method: 'POST',
      receivedData: body,
      timestamp: new Date().toISOString()
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      message: 'Invalid JSON body',
      method: 'POST'
    }, { status: 400 });
  }
}

// PUT method
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    return NextResponse.json({
      message: 'PUT request successful',
      method: 'PUT',
      updatedData: body,
      timestamp: new Date().toISOString()
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({
      message: 'Invalid JSON body',
      method: 'PUT'
    }, { status: 400 });
  }
}

// DELETE method
export async function DELETE(request: NextRequest) {
  return NextResponse.json({
    message: 'DELETE request successful',
    method: 'DELETE',
    timestamp: new Date().toISOString()
  }, { status: 200 });
}
