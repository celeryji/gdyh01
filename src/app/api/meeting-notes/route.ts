import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { MeetingNote } from '@/storage/database/shared/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer_id, customer_name, meeting_topic, customer_concern, current_progress, summary_draft, next_step } = body;

    if (!customer_id || !customer_name) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('meeting_notes')
      .insert({
        customer_id,
        customer_name,
        meeting_topic,
        customer_concern,
        current_progress,
        summary_draft,
        next_step,
      })
      .select()
      .single();

    if (error) {
      console.error('保存会议纪要失败:', error);
      return NextResponse.json(
        { error: `保存失败: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('保存会议纪要异常:', err);
    return NextResponse.json(
      { error: '服务器异常' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('customer_id');

    const client = getSupabaseClient();
    
    let query = client
      .from('meeting_notes')
      .select('*')
      .order('created_at', { ascending: false });

    if (customerId) {
      query = query.eq('customer_id', customerId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('查询会议纪要失败:', error);
      return NextResponse.json(
        { error: `查询失败: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: data || [] });
  } catch (err) {
    console.error('查询会议纪要异常:', err);
    return NextResponse.json(
      { error: '服务器异常' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }

    const body = await request.json();
    const { meeting_topic, summary_draft } = body;

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('meeting_notes')
      .update({
        meeting_topic,
        summary_draft,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) {
      console.error('更新会议纪要失败:', error);
      return NextResponse.json({ error: `更新失败: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('更新会议纪要异常:', err);
    return NextResponse.json({ error: '服务器异常' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { error } = await client
      .from('meeting_notes')
      .delete()
      .eq('id', parseInt(id));

    if (error) {
      console.error('删除会议纪要失败:', error);
      return NextResponse.json({ error: `删除失败: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('删除会议纪要异常:', err);
    return NextResponse.json({ error: '服务器异常' }, { status: 500 });
  }
}
