function PayGapByJob2017() {

  // Name for the visualisation to appear in the menu bar.
  this.name = 'Pay gap by job: 2017';

  // Each visualisation must have a unique ID with no special
  // characters.
  this.id = 'pay-gap-by-job-2017';

  // ********************************************************************
  // drawTitle function I wrote                                         *
  // ********************************************************************
  // Titles to show above the graph
  this.title = 'Gender pay gap by occupation(2017)'
  // ********************************************************************
  // drawTitle function I wrote                                         *
  // ********************************************************************

  // Names for each axis.
  this.xAxisLabel = 'Proportion of women(%)';
  this.yAxisLabel = 'Pay gap(%)';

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

  // Graph properties.
  this.pad = 20;
  this.dotSizeMin = 15;
  this.dotSizeMax = 40;

  // Preload the data. This function is called automatically by the
  // gallery when a visualisation is added.
  this.preload = function () {
    var self = this;
    this.data = loadTable(
      './data/pay-gap/occupation-hourly-pay-by-gender-2017.csv', 'csv', 'header',
      // Callback function to set the value
      // this.loaded to true.
      function (table) {
        self.loaded = true;
      });

  };

  this.setup = function () {
    // Get data from the table object.
    this.jobs = this.data.getColumn('job_subtype');
    this.propFemale = stringsToNumbers(this.data.getColumn('proportion_female'));
    this.payGap = stringsToNumbers(this.data.getColumn('pay_gap'));
    this.numJobs = stringsToNumbers(this.data.getColumn('num_jobs'));

    // Convert numerical data from strings to numbers.
    this.propFemale = stringsToNumbers(this.propFemale);
    this.payGap = stringsToNumbers(this.payGap);
    this.numJobs = stringsToNumbers(this.numJobs);

    // Set ranges for axes.
    //
    // Use full 100% for x-axis (proportion of women in roles).
    this.propFemaleMin = 0;
    this.propFemaleMax = 100;

    // For y-axis (pay gap) use a symmetrical axis equal to the
    // largest gap direction so that equal pay (0% pay gap) is in the
    // centre of the canvas. Above the line means men are paid
    // more. Below the line means women are paid more.
    this.payGapMin = -20;
    this.payGapMax = 20;

    // Find smallest and largest numbers of people across all
    // categories to scale the size of the dots.
    this.numJobsMin = min(this.numJobs);
    this.numJobsMax = max(this.numJobs);
  };

  this.destroy = function () {
  };

  // Map proportion of women to x-position
  this.mapX = function (value) {
    return map(
      value,
      this.propFemaleMin,
      this.propFemaleMax,
      this.layout.leftMargin,
      this.layout.rightMargin
    );
  };

  // Map pay gap to y-position (inverted y-axis)
  this.mapY = function (value) {
    return map(
      value,
      this.payGapMax,
      this.payGapMin,
      this.layout.topMargin,
      this.layout.bottomMargin
    );
  };


  this.draw = function () {
    if (!this.loaded) {
      console.log('Data not yet loaded');
      return;
    }

    // ********************************************************************
    // drawTitle function I wrote                                         *
    // ******************************************************************** 
    // Draw the title above the plot.
    drawTitle(this.title, this.layout);

    // ********************************************************************
    // drawTitle function I wrote                                         *
    // ********************************************************************

    // Y-axis tick labels + grid (helper function)
    drawYAxisTickLabels(
      this.payGapMin,
      this.payGapMax,
      this.layout,
      this.mapY.bind(this),
      0
    );

    // ********************************************************************
    // draw x-axis I wrote start                                      *
    // ******************************************************************** 

    //hard code the x-axis ticks since it's not showing up
    var xStep = (this.propFemaleMax - this.propFemaleMin) / this.layout.numXTickLabels;
    for (let i = 0; i <= this.layout.numXTickLabels; i++) {
      var value = this.propFemaleMin + i * xStep;
      drawXAxisTickLabel(value, this.layout, this.mapX.bind(this));
    }

    // ********************************************************************
    // draw x-axis I wrote end                                          *
    // ********************************************************************

    // Draw axes and labels
    drawAxis(this.layout);
    drawAxisLabels(
      this.xAxisLabel,
      this.yAxisLabel,
      this.layout
    );

    // ********************************************************************
    // draw bubble with gradiation color and hover effect I wrote start                                      *
    // ******************************************************************** 

    // Draw the bubbles with different colors
    noStroke();

    for (i = 0; i < this.data.getRowCount(); i++) {
      // color by paygap direction
      if (this.payGap[i] > 0) {
        fill(220, 80, 80, 180); // where man earn more
      }
      else {
        fill(80, 120, 220, 180); //where woman earn more
      }

      // Draw an ellipse for each point
      // size = numJobs
      size = map(
        this.numJobs[i],
        this.numJobsMin,
        this.numJobsMax,
        this.dotSizeMin,
        this.dotSizeMax
      );
      // x = propFemale, also adjust to avoid the bubbles to go beyond the Y-axis 
      x = map(
        this.propFemale[i],
        this.propFemaleMin,
        this.propFemaleMax,
        this.layout.leftMargin + size / 2,
        this.layout.rightMargin - size / 2
      );
      // y = payGap
      y = map(
        this.payGap[i],
        this.payGapMax,
        this.payGapMin,
        this.layout.topMargin + size / 2,
        this.layout.bottomMargin - size / 2
      );

      //Color the bubbles with red/blue color with gradation, the redder the gap is deeper
      let t = map(abs(this.payGap[i]), 0, this.payGapMax, 0, 1);
      if (this.payGap[i] > 0) {
        fill(lerpColor(color(255, 200, 200), color(220, 80, 80), t)); //from pink to red
      } else {
        fill(lerpColor(color(200, 200, 255), color(80, 150, 250), t)); //from light blue to blue
      }

      ellipse(x, y, size);

      // Hover the mouse will show the job and percentage
      if (dist(mouseX, mouseY, x, y) <= size / 2) {
        fill(0, 50); // semi-transparent black overlay
        rect(0, 0, width, height);

        fill(255);
        textAlign('center', 'center');

        push();
        textSize(36);
        text(
          `${this.jobs[i]}\nWomen: ${this.propFemale[i]}%\nPay gap: ${this.payGap[i]}%`,
          width / 2,
          height / 2
        );
        pop(); // not to affect the text in x-axis, y-axis and title
      }

    }

    // ********************************************************************
    // draw bubble with gradiation color and hover effect I wrote start                                      *
    // ******************************************************************** 
  };

}
