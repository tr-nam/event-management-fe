import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import React from 'react'

const RecentEvents = ({ className }) => {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle>Sự kiện gần đây</CardTitle>
                <CardDescription>Danh sách các sự kiện vừa được tạo gần đây.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <p>Event 1 - Đã tạo vào 01/01/2024</p>
                    <p>Event 2 - Đã tạo vào 02/01/2024</p>
                    <p>Event 3 - Đã tạo vào 03/01/2024</p>
                    <p>Event 4 - Đã tạo vào 04/01/2024</p>
                    <p>Event 5 - Đã tạo vào 05/01/2024</p>
                </div>
            </CardContent>
        </Card>
    )
}

export default RecentEvents