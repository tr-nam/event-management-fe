import RecentEvents from '@/components/layouts/Dashboard/ RecentEvents'
import { ChartBarLabelCustom } from '@/components/layouts/Dashboard/BarChart'
import CardStats from '@/components/layouts/Dashboard/CardStats'
import { ChartPieInteractive } from '@/components/layouts/Dashboard/PieChart'
import { Button } from '@/components/ui/button'
import { useDashboard } from '@/hooks/useDashboard'
import { useQueryClient } from '@tanstack/react-query'
import { RefreshCcw } from 'lucide-react'
import React, { useEffect, useState } from 'react'

const Dashboard = () => {
    const queryClient = useQueryClient();
    const [lastUpdated, setLastUpdated] = useState(Date.now());
    const [general, setGeneral] = useState({
        total_checkins: 0,
        total_events: 0,
        total_registrations: 0,
        total_users: 0,
    });
    const [eventStatus, setEventStatus] = useState({
        ongoing: 0,
        past: 0,
        upcoming: 0,
    });
    const [byFaculty, setByFaculty] = useState([]);
    const { data, error, isLoading } = useDashboard();

    const handleReload = () => {
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        setLastUpdated(Date.now());
    };
    useEffect(() => {
        if (data) {
            setGeneral({
                total_checkins: data.general.total_checkins,
                total_events: data.general.total_events,
                total_registrations: data.general.total_registrations,
                total_users: data.general.total_users,
            });
            setEventStatus({
                ongoing: data.event_status.ongoing,
                past: data.event_status.past,
                upcoming: data.event_status.upcoming,
            });
            setByFaculty(data.demographics.by_faculty);
        }
    }, [data]);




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
                    content={general.total_events}
                    desc='Tổng số sự kiện'
                />
                <CardStats
                    title='Số sinh viên đang ký'
                    content={general.total_registrations}
                    desc='Tổng số sinh viên đăng ký'
                />
                <CardStats
                    title='Số lượt check-in'
                    content={general.total_checkins}
                    desc='Tổng số lượt check-in'
                    className="col-start-1 row-start-2"
                />
                <CardStats
                    title='Số sinh viên'
                    content={general.total_users}
                    desc='Tổng số sinh viên'
                    className="col-start-2 row-start-2"
                />
                <div className="col-span-2 row-span-2 col-start-3 row-start-1">
                    <div className="">
                        <ChartPieInteractive eventStatus={eventStatus} />
                    </div>
                </div>
                <div className='col-span-2'>
                    <ChartBarLabelCustom byFaculty={byFaculty} />
                </div>
                <RecentEvents className="col-span-2 rounded-md" />
            </div>
        </div>
    )
}

export default Dashboard