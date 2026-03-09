function GamerBehavior() {

  // Name for the visualisation to appear in the menu bar.
  this.name = 'Online gaming behavior';

  // Each visualisation must have a unique ID with no special
  // characters.
  this.id = 'gamer-behavior-online';

  // Titles to show above the graph
  this.title = 'Online Gaming Behavior Insights'

  //Same layout format as pay-gap-1997-2017.js
  var marginSize = 35;

  // Layout object controlling margins and plot area
  this.layout = {
    marginSize: marginSize,
    leftMargin: marginSize * 2,
    rightMargin: width - marginSize,
    topMargin: marginSize,
    bottomMargin: height - marginSize * 2,
    pad: 5,

    plotWidth: function () {
      return this.rightMargin - this.leftMargin;
    },

    plotHeight: function () {
      return this.bottomMargin - this.topMargin;
    },

    grid: true,
    numXTickLabels: 5,
    numYTickLabels: 8
  };

  // Property to represent whether data has been loaded.
  this.loaded = false;


  //-------------start of setups for Waffle/Histogram chart-------------------
  var waffles = [];
  var histograms = [];

  //Variables for Waffle chart
  var waffleColumns = [
    "Gender",
    "Location",
    "GameGenre",
    "GameDifficulty",
    "InGamePurchases",
    "EngagementLevel"
  ];

  //Variables for histogram
  var histogramColumns = [
    "SessionsPerWeek",
    "AvgSessionDurationMinutes",
    "PlayerLevel",
    "AchievementsUnlocked",
    "PlayTimeHours"
  ];

  //Variables for UI
  var columnSelect;
  var valueSelect;
  var applyButton;

  //Filter conditions for dropdown
  var selectedColumn = null;
  var selectedValue = null;

  // Preload the data. This function is called automatically by the
  // gallery when a visualisation is added.
  this.preload = function () {
    var self = this;
    this.data = loadTable(
      './data/gamer-behavior/Adjusted_online_gaming_behavior_insights.csv', 'csv', 'header',
      // Callback function to set the value
      // this.loaded to true.
      function (table) {
        self.loaded = true;
      });

  };

  //function of the palette for the waffles
  this.colorPalette = function (i) {

    let colors = [

      color(239, 83, 80),
      color(66, 165, 245),
      color(102, 187, 106),
      color(255, 202, 40),
      color(171, 71, 188),
      color(255, 112, 67)

    ];

    //repeat the color viaration if the number of colors exceed 6
    return colors[i % colors.length];

  }

  this.setup = function () {
    //createCanvas(1000, 1000);

    this.createUI();

    this.rebuildCharts(this.data);
  }

  this.destroy = function () {
  };

  this.draw = function () {
    if (!this.loaded) {
      console.log("Data not loaded yet");
      return;
    }

    background(255);

    // Draw the title above the plot.
    drawTitle(this.title, this.layout);

    // 显示当前筛选条件
    this.drawFilterInfo();

    // 绘制所有 waffle chart
    for (let w of waffles) {
      w.draw();
      w.checkMouse(mouseX, mouseY);
    }

    // 绘制所有 histogram
    for (let h of histograms) {
      h.draw();
    }

  };

  //     // Create a select DOM element.
  //   this.select = createSelect();

  //   // Set select position.
  //   this.select.position(350, 40);

  //   // Fill the options with all company names.
  //   for (var i = 0; i < this.data.columns.length; i++) {
  //     this.select.option(this.data.columns[i]);
  //   }
  // };

  // this.destroy = function () {
  //   this.select.remove();

  // 获取数组中的唯一值
    this.getUniqueValues = function (arr) {

        let unique = [];

        for (let v of arr) {

            if (!unique.includes(v)) {
                unique.push(v);
            }

        }

        return unique;

    }

    // 显示当前 filter 信息
    this.drawFilterInfo = function () {

        textSize(14);

        if (selectedColumn == null) {

            text("Filter: All Players", 105, 100);

        } else {

            text(
                "Filter: " + selectedColumn + " = " + selectedValue,
                105,
                100
            );
        }
    }


  // 创建 UI 控件（下拉菜单和按钮）
  this.createUI = function () {

    columnSelect = createSelect();
    columnSelect.position(350, 60);

    // 下拉菜单加入所有可筛选的列
    for (let c of waffleColumns) {
      columnSelect.option(c);
    }

    // 当列改变时更新 value 下拉菜单
    //columnSelect.changed(this.updateValues());
    columnSelect.changed(() => this.updateValues());

    valueSelect = createSelect();
    valueSelect.position(500, 60);

    // 创建 Apply Filter 按钮
    applyButton = createButton("Apply Filter");
    applyButton.position(630, 60);
    //applyButton.mousePressed(this.applyFilter());
    applyButton.mousePressed(() => this.applyFilter());

    this.updateValues();
  }

  // 当用户选择不同 column 时更新 value 下拉菜单
  this.updateValues = function () {

    valueSelect.html("");

    let col = columnSelect.value();

    // 获取该 column 的所有唯一值
    let values = this.getUniqueValues(this.data.getColumn(col));

    for (let v of values) {
      valueSelect.option(v);
    }

  }

  // 应用 filter
  this.applyFilter = function () {

    selectedColumn = columnSelect.value();
    selectedValue = valueSelect.value();

    let filteredRows = [];

    // 遍历所有数据行
    for (let i = 0; i < this.data.getRowCount(); i++) {

      let row = this.data.getRow(i);

      // 如果这一行符合 filter 条件
      if (row.get(selectedColumn) == selectedValue) {

        filteredRows.push(row);

      }

    }

    // 创建一个新的 table 来存储筛选后的数据
    let filteredTable = new p5.Table();

    // 添加所有列
    for (let c of this.data.columns) {
      filteredTable.addColumn(c);
    }

    // 复制筛选后的数据行
    for (let r of filteredRows) {

      let newRow = filteredTable.addRow();

      for (let c of this.data.columns) {
        newRow.set(c, r.get(c));
      }

    }

    // 根据筛选后的数据重新生成图表
    this.rebuildCharts(filteredTable);

  }

  // 重建所有图表
  this.rebuildCharts = function (table) {

    waffles = [];
    histograms = [];

    this.createWaffles(table);
    this.createHistograms(table);

  }

  this.destroy = function () {
    if (columnSelect) {
        columnSelect.remove();
        columnSelect = null; // 清理引用
    }
    if (valueSelect) {
        valueSelect.remove();
        valueSelect = null;
    }
    if (applyButton) {
        applyButton.remove();
        applyButton = null;
    }
};

  // 创建所有 waffle chart
  this.createWaffles = function (table) {

    for (let i = 0; i < waffleColumns.length; i++) {

      let col = waffleColumns[i];

      // 获取这一列的所有分类
      let values = this.getUniqueValues(
        table.getColumn(col)
      );

      // 创建 waffle chart
      waffles.push(
        new Waffle(
          50 + i * 180,
          120,
          160,
          160,
          10,
          10,
          table,
          col,
          values
        )
      );

    }

  }

  // 创建所有 histogram
  this.createHistograms = function (table) {

    for (let i = 0; i < histogramColumns.length; i++) {

      let col = histogramColumns[i];

      histograms.push(
        new Histogram(
          50 + i * 250,
          400,
          200,
          200,
          table,
          col,
          10
        )
      );

    }

  }
}
