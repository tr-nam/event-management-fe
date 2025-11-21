import RecentEvents from '@/components/layouts/Dashboard/ RecentEvents'
import { ChartBarLabelCustom } from '@/components/layouts/Dashboard/BarChart'
import CardStats from '@/components/layouts/Dashboard/CardStats'
import { ChartPieInteractive } from '@/components/layouts/Dashboard/PieChart'
import { Button } from '@/components/ui/button'
import { RefreshCcw } from 'lucide-react'
import React, { useState } from 'react'

const Dashboard = () => {
    const [lastUpdated, setLastUpdated] = useState(Date.now());

    const handleReload = () => {
        setLastUpdated(Date.now());
    };
    return (
        <div className='p-4 space-y-4'>
            <div className='flex items-center justify-between'>
                <div>
                    <h1 className='font-bold text-2xl' >Dasboard</h1>
                    <p className='text-muted-foreground'>Tổng quan về hoạt động sự kiện</p>
                </div>
                <div className='flex items-center gap-2'>
                    <p>Cập nhật lần cuối: {new Date(lastUpdated).toLocaleString()}</p>
                    <Button
                        onClick={handleReload}
                        variant={"ghost"}
                        className="p-1 rounded-full"
                        aria-label="Tải lại"
                    >
                        <RefreshCcw className="w-5 h-5" />
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-4 grid-rows-2 gap-4">
                <CardStats
                    title='Số sự kiện'
                    content='1234'
                    desc='Tổng số sự kiện'
                />
                <CardStats
                    title='Số sinh viên đang ký'
                    content='1234'
                    desc='Tổng số sinh viên đăng ký'
                />
                <CardStats
                    title='Số lượt check-in'
                    content='12'
                    desc='Tổng số lượt check-in'
                    className="col-start-1 row-start-2"
                />
                <CardStats
                    title='Số sinh viên'
                    content='123'
                    desc='Tổng số sinh viên'
                    className="col-start-2 row-start-2"
                />
                <div className="col-span-2 row-span-2 col-start-3 row-start-1">
                    <div className="">
                        <ChartPieInteractive />
                    </div>
                </div>
                <div className='col-span-2'>
                    <ChartBarLabelCustom />
                </div>
                <RecentEvents className="col-span-2 rounded-md" />
            </div>
        </div>
    )
}

export default Dashboard