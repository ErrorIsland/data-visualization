function Waffle(x, y, width, height, boxes_across, boxes_down, table, columnHeading, possibleValues) {

    var x = x;
    var y = y;
    var height = height;
    var width = width;
    var boxes_across = boxes_across;
    var boxes_down = boxes_down;

    var column = table.getColumn(columnHeading);
    var possibleValues = possibleValues;

    //var colours = ["red", "green", "blue", "purple", "yellow", "orange"];
    this.colorPalette = function (i) {

        let colors = [

            color(239, 83, 80),
            color(66, 165, 245),
            color(102, 187, 106),
            color(255, 202, 40),
            color(171, 71, 188),
            color(255, 112, 67)

        ];

        return colors[i % colors.length];
    }

    var categories = [];
    var boxes = [];

    // Helper: 找类别索引
    this.categoryLocation = function (categoryName) {
        for (var i = 0; i < categories.length; i++) {
            if (categoryName == categories[i].name) {
                return i;
            }
        }
        return -1;
    }

    // 添加类别并计算数量和盒子数量
    this.addCategories = function () {
        for (var i = 0; i < possibleValues.length; i++) {
            categories.push({
                "name": possibleValues[i],
                "count": 0,
                "colour": this.colorPalette(i),
            })
        }

        for (var i = 0; i < column.length; i++) {

            var catLocation = this.categoryLocation(column[i]);

            if (catLocation != -1) {
                categories[catLocation].count++;
            }
        }

        //iterate over the categories and add propotions

        for (var i = 0; i < categories.length; i++) {
            categories[i].boxes = round((categories[i].count / column.length) * (boxes_down * boxes_across));
        }
    }

    // 创建每个 Box 对象
    this.addBoxes = function () {
        var currentCategory = 0;
        var currentCategoryBox = 0;

        var boxWidth = width / boxes_across;
        var boxHeight = height / boxes_down;

        for (var i = 0; i < boxes_down; i++) {
            boxes.push([]);

            for (var j = 0; j < boxes_across; j++) {

                if (currentCategoryBox == categories[currentCategory].boxes) {
                    currentCategoryBox = 0;
                    currentCategory++;
                    if (currentCategory >= categories.length) {
                        currentCategory = -1; // 剩余格子空白
                    }
                }

                boxes[i].push(
                    new Box(
                        x + (j * boxWidth),
                        y + (i * boxHeight),
                        boxWidth,
                        boxHeight,
                        categories[currentCategory]
                    )
                );

                currentCategoryBox++;
            }
        }
    }

    //add categories
    this.addCategories();
    this.addBoxes();

    this.draw = function () {
        //draw waffle diagram
        for (var i = 0; i < boxes.length; i++) {
            for (var j = 0; j < boxes[i].length; j++) {
                if (boxes[i][j].category != undefined) {
                    boxes[i][j].draw();
                }
            }
        }

    }

    this.checkMouse = function (mouseX, mouseY) {
        for (var i = 0; i < boxes.length; i++) {
            for (var j = 0; j < boxes[i].length; j++) {
                if (boxes[i][j].category != undefined) {
                    var mouseOver = boxes[i][j].mouseOver(mouseX, mouseY);
                    if (mouseOver != false) {
                        push();
                        fill(0);
                        textSize(20);
                        var tWidth = textWidth(mouseOver);
                        textAlign(LEFT, TOP);
                        rect(mouseX, mouseY, tWidth + 20, 40);
                        fill(255);
                        text(mouseOver, mouseX + 10, mouseY + 10);
                        pop();

                        break;

                    }
                }
            }
        }
    }
}