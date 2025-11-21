import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
    total: {
        label: "Số lượng sinh viên",
        color: "var(--chart-2)",
    },
    label: {
        color: "var(--background)",
    },
}

export function ChartBarLabelCustom({ byFaculty }) {
    const chartData = byFaculty?.map((item) => ({
        faculty_name: item.faculty_name,
        total: item.total,
    })) || [
            { faculty_name: "CNTT", total: 186 },
            { faculty_name: "Đồ họa", total: 305 },
        ]

    return (
        <Card>
            <CardHeader>
                <CardTitle>Biểu đồ - Số lượng sinh viên tham gia</CardTitle>
                <CardDescription>Số lượng sinh viên của các khoa tham gia sự kiện.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig}>
                    <BarChart
                        accessibilityLayer
                        data={chartData}
                        layout="vertical"
                        margin={{
                            right: 16,
                        }}
                    >
                        <CartesianGrid horizontal={false} />
                        <YAxis
                            dataKey="faculty_name"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 20)}
                            width={100}
                            hide
                        />
                        <XAxis dataKey="total" type="number" hide />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Bar
                            dataKey="total"
                            layout="vertical"
                            fill="var(--color-total)"
                            radius={4}
                        >
                            <LabelList
                                dataKey="faculty_name"
                                position="insideLeft"
                                offset={8}
                                className="fill-white"
                                fontSize={12}
                            />
                            <LabelList
                                dataKey="total"
                                position="right"
                                offset={8}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
