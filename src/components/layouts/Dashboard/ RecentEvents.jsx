import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import React from 'react'

const RecentEvents = ({ className }) => {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle>Sự kiện gần đây</CardTitle>
                <CardDescription>Danh sách các sự kiện vừa được tạo gần đây.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((item) => (
                        <Skeleton key={item} className="h-12 w-full mb-2" />
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export default RecentEvents