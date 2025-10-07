import React from 'react'
import SidebarVolunteers from './SidebarVolunteers.jsx'
// import { Outlet } from 'react-router-dom';


const DashboardVolunteers = () => {
    return (
        <div className=''>
            <SidebarVolunteers />
            <div>
                <Outlet />
            </div>
        </div>
    )
}

export default DashboardVolunteers