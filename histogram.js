// Histogram 类
// 用来显示连续变量的分布
function Histogram(x, y, w, h, table, column, bins) {

    let values = [];

    let col = table.getColumn(column);

    // 将字符串转换为 float
    for (let v of col) {
        values.push(float(v));
    }

    // 找到最小值和最大值
    let minVal = min(values);
    let maxVal = max(values);

    // 计算每个 bin 的宽度
    let binSize = (maxVal - minVal) / bins;

    // 创建 bins 数组用于计数
    let counts = new Array(bins).fill(0);

    // 统计每个 bin 的数量
    for (let v of values) {

        let index = floor((v - minVal) / binSize);

        if (index >= bins) {
            index = bins - 1;
        }

        counts[index]++;

    }

    // 找到最大的 bin count
    let maxCount = max(counts);

    this.draw = function () {

        push();

        translate(x, y);

        let barWidth = w / bins;

        // 绘制每个柱状条
        for (let i = 0; i < bins; i++) {

            let barHeight = map(
                counts[i],
                0,
                maxCount,
                0,
                h
            );

            fill(100, 150, 250);

            rect(
                i * barWidth,
                h - barHeight,
                barWidth - 2,
                barHeight
            );

        }

        // 绘制坐标轴
        stroke(0);
        line(0, 0, 0, h);
        line(0, h, w, h);

        // y轴刻度数量
        let tickCount = 5;

        // 原始刻度大小
        let rawStep = maxCount / tickCount;

        // 计算数量级（10,100,1000）
        let magnitude = pow(10, floor(log(rawStep) / log(10)));

        // 生成美观刻度
        let step = ceil(rawStep / magnitude) * magnitude;

        // 绘制 y 轴刻度
        for (let i = 0; i <= tickCount; i++) {

            let y = map(i * step, 0, maxCount, h, 0);

            stroke(200);
            line(0, y, w, y);

            fill(0);
            noStroke();

            textAlign(RIGHT);
            text(i * step, -5, y + 4);

        }

        textAlign(CENTER);

        // 绘制 x 轴 bin 标签
        for (let i = 0; i < bins; i++) {

            let start = minVal + i * binSize;
            let end = start + binSize;

            let label = floor(start);

            let x = i * barWidth + barWidth / 2;

            text(label, x, h + 15);

        }

        fill(0);
        textAlign(CENTER);
        text(column, w / 2, -0.3 * h);

        pop();

    }

}