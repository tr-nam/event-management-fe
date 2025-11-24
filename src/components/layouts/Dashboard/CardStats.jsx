import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Car } from 'lucide-react'
import React from 'react'

const CardStats = ({ className, title = "Card Title", content = "0", desc = "Description" }) => {
    return (
        <Card className={className + "items-center text-center"}>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-4xl font-bold">{content}</p>
            </CardContent>
        </Card>
    )
}

export default CardStats