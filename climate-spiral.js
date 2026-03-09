function ClimateSpiral() {

  // Name for the visualisation to appear in the menu bar.
  this.name = 'Climate Spiral';

  // Each visualisation must have a unique ID with no special
  // characters.
  this.id = 'climate-spiral';

  // Titles to show above the graph
  this.title = 'Climate change since 1880(Spiral)'

  // Names for each axis.
  this.xAxisLabel = 'year';
  this.yAxisLabel = '℃';

  var marginSize = 35;

  // Layout object to store all common plot layout parameters and
  // methods.
  this.layout = {
    marginSize: marginSize,

    // Margin positions around the plot. Left and bottom have double
    // margin size to make space for axis and tick labels on the canvas.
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
  };

  // Property to represent whether data has been loaded.
  this.loaded = false;

  // Preload the data. This function is called automatically by the
  // gallery when a visualisation is added.
  this.preload = function () {
    var self = this;
    this.data = loadTable(
      './data/surface-temperature/ClimeSpiral-temperature.csv', 'csv', 'header',
      // Callback function to set the value
      // this.loaded to true.
      function (table) {
        self.loaded = true;
      });
  };

  //Fundermental variables for Climate Spiral
  this.data = null;
  var months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  var zeroRadius = 125;
  var oneRadius = 200;
  var currentRow = 0;
  var currentMonth = 0;
  var previousAnomaly = 0;
  var isAnimationFinished = false; //check if the drawing of spiral is finished

  //Maximum/Minimum temperatures and the interaction
  var maxTemp = -Infinity, minTemp = Infinity;
  var maxPos = { x: 0, y: 0, val: 0, year: "" };
  var minPos = { x: 0, y: 0, val: 0, year: "" };

  //keep the function loop so that the mouse hover interaction
  //won't stop when finish the drawing of the spiral
  this.setup = function () {
    loop();
  };

  //Use Vector from P5.js to calculate the distance between the dot and line
  //Reference here with others demo code: https://editor.p5js.org/solub/sketches/JkjZA2ZOS

  //Function to finde the shortest distance from dot P to line ab
  function getClosestPointOnSegment(a, b, p) {
    var d1 = p5.Vector.sub(b, a);
    var d2 = p5.Vector.sub(p, a);
    var l1 = d1.mag();

    //Calculate the projection and constrain it within the line (not to over the line)
    var dotp = constrain(d2.dot(d1.copy().normalize()), 0, l1);

    //return the nearest/shortest dot
    return p5.Vector.add(a, d1.copy().normalize().mult(dotp));

  }

  this.draw = function () {
    //set the background to black because it's cool and easier to see
    background(0);

    //Draw the title above the plot.
    drawTitle(this.title, this.layout);

    //set the center value into variables
    var centerX = width / 2, centerY = height / 2;

    if (!this.loaded) {
      console.log('Data not yet loaded');
      return;
    }

    push();

    //change the start coordinate to center of the canvas
    translate(centerX, centerY);
    //draw the bacground of the circles, months and temperature
    drawStaticBackground(zeroRadius, oneRadius, months);

    var hoverData = null;
    var highlightLine = null;
    var firstValue = true;

    //calculate the vector of the mouse position to the new center/start coordinate
    var mouseV = createVector(mouseX - centerX, mouseY - centerY);
    var endRow;
    if (isAnimationFinished == true) {
      endRow = this.data.getRowCount(); //to check if the drawing of spiral is finished and then 
    } else {
      endRow = currentRow + 1;
    } 

    //draw the loop
    for (var j = 0; j < endRow; j++) {
      var row = this.data.getRow(j);
      var currentYear = row.get("Year");
      
      var endMonth;
      if (isAnimationFinished == false && j == currentRow) {
        endMonth = currentMonth;
      } else {
        endMonth = months.length;
      }

      for (var i = 0; i < endMonth; i++) {
        var anomaly = row.get(months[i]);
        if (anomaly !== "***") {
          anomaly = parseFloat(anomaly);

          if (anomaly > maxTemp) { 
            maxTemp = anomaly; 
            maxPos.val = anomaly;
            maxPos.year = currentYear;
          }
          if (anomaly < minTemp) { 
            minTemp = anomaly; 
            minPos.val = anomaly;
            minPos.year = currentYear;
          }

          var angle = map(i, 0, months.length, 0, TWO_PI) - PI / 3;
          var r = map(anomaly, 0, 1, zeroRadius, oneRadius);
          var x1 = r * cos(angle);
          var y1 = r * sin(angle);

          if (anomaly == maxTemp) { maxPos.x = x1; maxPos.y = y1; }
          if (anomaly == minTemp) { minPos.x = x1; minPos.y = y1; }

          if (firstValue == false) {
            var pr = map(previousAnomaly, 0, 1, zeroRadius, oneRadius);
            var x2 = pr * cos(angle - PI / 6);
            var y2 = pr * sin(angle - PI / 6);

            //use the vector to identify if the mouse is hovering over any lines
            var startV = createVector(x2, y2);
            var endV = createVector(x1, y1);
            var closestV = getClosestPointOnSegment(startV, endV, mouseV);
            var d = p5.Vector.dist(mouseV, closestV);

            //if the distance between the mouse and the line is within 5 pixels, 
            //then show the year and average temperature, and highlight the line
            if (d < 5) {
              hoverData = { year: currentYear, temp: anomaly, month: months[i] };
              highlightLine = { x1: x1, y1: y1, x2: x2, y2: y2 };
            }

            var avg = (anomaly + previousAnomaly) * 0.5;
            var lineColor;
            if (avg < 0) {
              lineColor = lerpColor(color(255), color(0, 100, 255), abs(avg));
            } else {
              lineColor = lerpColor(color(255), color(255, 50, 0), abs(avg));
            }

            stroke(lineColor);
            strokeWeight(1.2);
            line(x1, y1, x2, y2);
          }
          firstValue = false;
          previousAnomaly = anomaly;
        }
      }
      
      if (j == endRow - 1) { 
        fill(255); noStroke(); textSize(32); text(currentYear, 0, 0); 
      }
    }

    //draw the highlight for lines when mouse is hovering
    if (highlightLine != null) {
      stroke(255, 255, 0);
      strokeWeight(4);
      line(highlightLine.x1, highlightLine.y1, highlightLine.x2, highlightLine.y2);
    }

    //draw the yellow dots for maximum and minimum temperature also during the drawing
    if (maxPos.year != "") {
      fill(255, 255, 0); noStroke();
      ellipse(maxPos.x, maxPos.y, 8, 8);
      ellipse(minPos.x, minPos.y, 8, 8);
      
      if (p5.Vector.dist(mouseV, createVector(maxPos.x, maxPos.y)) < 10) {
        hoverData = { year: maxPos.year, temp: maxPos.val, label: "MAX" };
      }
      if (p5.Vector.dist(mouseV, createVector(minPos.x, minPos.y)) < 10) {
        hoverData = { year: minPos.year, temp: minPos.val, label: "MIN" };
      }
    }

    pop();

    if (hoverData != null) {
      drawTooltip(hoverData);
    }

    //update the animation of drawing
    if (isAnimationFinished == false) {
      currentMonth = currentMonth + 1;
      if (currentMonth >= months.length) {
        currentMonth = 0;
        currentRow = currentRow + 1;
        if (currentRow >= this.data.getRowCount()) {
          isAnimationFinished = true;
        }
      }
    }
  };

  // 辅助函数保持原样
  function drawStaticBackground(zR, oR, mos) {
    stroke(255, 50); noFill();
    circle(0, 0, zR * 2); circle(0, 0, oR * 2); circle(0, 0, 500);
    fill(255); noStroke(); textSize(14);
    text("0°", zR + 15, 0); text("1°", oR + 15, 0);
    for (var i = 0; i < mos.length; i++) {
      var a = map(i, 0, mos.length, 0, TWO_PI);
      text(mos[i], 280 * cos(a), 280 * sin(a));
    }
  }

  //draw the tooltip along with the mouse to show the year and average temperature
  function drawTooltip(data) {
    var labelText = "";
    if (data.label) { labelText = data.label + ": "; }
    var monthText = "";
    if (data.month) { monthText = " " + data.month; }
    
    var txt = labelText + data.year + monthText + " | " + data.temp + "°C";
    
    push();
    var tw = textWidth(txt);
    fill(255, 245); stroke(255, 255, 0); strokeWeight(1);
    rect(mouseX + 15, mouseY - 35, tw + 20, 28, 5);
    noStroke(); fill(0); textAlign(LEFT, CENTER); textSize(14);
    text(txt, mouseX + 25, mouseY - 21);
    pop();
  }
}