/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 80.0232288037166, "KoPercent": 19.97677119628339};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7547706729159692, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.808300395256917, 500, 1500, "T01 Відкрити головну"], "isController": true}, {"data": [0.7312252964426877, 500, 1500, "06 GET /search?q=Україна"], "isController": false}, {"data": [0.7369565217391304, 500, 1500, "05 GET стаття (корельований URL)"], "isController": false}, {"data": [0.7786561264822134, 500, 1500, "07 GET неіснуюча сторінка (очікується 404)"], "isController": false}, {"data": [0.7905138339920948, 500, 1500, "03 GET /news?page=2"], "isController": false}, {"data": [0.7312252964426877, 500, 1500, "T03 Розділ сайту (CSV)"], "isController": true}, {"data": [0.7004405286343612, 500, 1500, "04 GET /{section} (з CSV)"], "isController": false}, {"data": [0.6719367588932806, 500, 1500, "T02 Стрічка новин"], "isController": true}, {"data": [0.808300395256917, 500, 1500, "01 GET / (головна)"], "isController": false}, {"data": [0.7312252964426877, 500, 1500, "T05 Пошук"], "isController": true}, {"data": [0.7608695652173914, 500, 1500, "T04 Читання статті"], "isController": true}, {"data": [0.8003952569169961, 500, 1500, "02 GET /news"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1722, 344, 19.97677119628339, 299.7067363530783, 52, 10326, 156.0, 487.8000000000002, 1150.6999999999944, 1793.6399999999994, 9.247722976456437, 201.47265591435385, 3.3232745773543564], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Відкрити головну", 253, 40, 15.810276679841897, 308.81818181818176, 67, 3296, 232.0, 486.79999999999995, 829.9999999999945, 2095.2400000000102, 1.4893216228307706, 39.89251718900845, 0.4930469044332336], "isController": true}, {"data": ["06 GET /search?q=Україна", 253, 62, 24.50592885375494, 280.7707509881423, 52, 3450, 142.0, 500.0, 1262.0999999999997, 3311.4000000000005, 1.4590626243519282, 3.625906237204367, 0.5556976791965351], "isController": false}, {"data": ["05 GET стаття (корельований URL)", 230, 46, 20.0, 378.1391304347827, 68, 7388, 222.5, 629.8000000000002, 1300.5999999999997, 3361.7599999999998, 1.330610403059247, 33.06743686289795, 0.56710827805997], "isController": false}, {"data": ["07 GET неіснуюча сторінка (очікується 404)", 253, 49, 19.367588932806324, 245.56916996047437, 69, 3452, 137.0, 379.4, 678.599999999995, 2357.9800000000146, 1.4617264549378044, 20.069670331575026, 0.5338727481901746], "isController": false}, {"data": ["03 GET /news?page=2", 253, 46, 18.181818181818183, 320.6284584980239, 60, 10326, 146.0, 432.99999999999966, 1272.8, 5500.840000000071, 1.525116192152584, 43.10786787400008, 0.5212799484896526], "isController": false}, {"data": ["T03 Розділ сайту (CSV)", 253, 58, 22.92490118577075, 303.7588932806325, 0, 10321, 148.0, 520.1999999999999, 1064.7999999999977, 2638.7800000000097, 1.5150698549006223, 37.78511304449694, 0.4614415564049129], "isController": true}, {"data": ["04 GET /{section} (з CSV)", 227, 58, 25.550660792951543, 338.54625550660785, 67, 10321, 158.0, 550.2, 1213.9999999999995, 2948.9599999999987, 1.464213839723412, 40.69932815281683, 0.49703070374180813], "isController": false}, {"data": ["T02 Стрічка новин", 253, 63, 24.90118577075099, 557.2252964426879, 157, 10585, 330.0, 1093.9999999999993, 1465.6999999999996, 6645.120000000055, 1.5137010889075029, 87.41825948680747, 1.0244090377079096], "isController": true}, {"data": ["01 GET / (головна)", 253, 40, 15.810276679841897, 308.81818181818176, 67, 3296, 232.0, 486.79999999999995, 829.9999999999945, 2095.2400000000102, 1.4910946874594813, 39.94000996027676, 0.49363388578980866], "isController": false}, {"data": ["T05 Пошук", 253, 62, 24.50592885375494, 280.77075098814225, 52, 3450, 142.0, 500.0, 1262.0999999999997, 3311.4000000000005, 1.4644424121045136, 3.639275509805397, 0.5577466217976176], "isController": true}, {"data": ["T04 Читання статті", 253, 46, 18.181818181818183, 343.7667984189725, 0, 7388, 191.0, 578.0, 1278.1999999999998, 3337.840000000001, 1.4693156938015786, 33.19495243054144, 0.5692951767389323], "isController": true}, {"data": ["02 GET /news", 253, 43, 16.99604743083004, 236.59683794466412, 70, 3294, 145.0, 437.3999999999999, 653.0999999999993, 1419.2600000000023, 1.5161321252217268, 44.704724560591345, 0.507845038038137], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 3&nbsp;283 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;290 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 7&nbsp;388 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;293 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["429/Too Many Requests", 335, 97.38372093023256, 19.454123112659698], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;333 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;450 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;296 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 10&nbsp;326 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}, {"data": ["The operation lasted too long: It took 3&nbsp;294 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, 0.29069767441860467, 0.05807200929152149], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1722, 344, "429/Too Many Requests", 335, "The operation lasted too long: It took 3&nbsp;283 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 3&nbsp;290 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 7&nbsp;388 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 3&nbsp;293 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["06 GET /search?q=Україна", 253, 62, "429/Too Many Requests", 59, "The operation lasted too long: It took 3&nbsp;293 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 3&nbsp;333 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 3&nbsp;450 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", ""], "isController": false}, {"data": ["05 GET стаття (корельований URL)", 230, 46, "429/Too Many Requests", 44, "The operation lasted too long: It took 3&nbsp;290 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "The operation lasted too long: It took 7&nbsp;388 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", "", "", ""], "isController": false}, {"data": ["07 GET неіснуюча сторінка (очікується 404)", 253, 49, "429/Too Many Requests", 49, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03 GET /news?page=2", 253, 46, "429/Too Many Requests", 45, "The operation lasted too long: It took 10&nbsp;326 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["04 GET /{section} (з CSV)", 227, 58, "429/Too Many Requests", 57, "The operation lasted too long: It took 3&nbsp;283 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["01 GET / (головна)", 253, 40, "429/Too Many Requests", 39, "The operation lasted too long: It took 3&nbsp;296 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["02 GET /news", 253, 43, "429/Too Many Requests", 42, "The operation lasted too long: It took 3&nbsp;294 milliseconds, but should not have lasted longer than 3&nbsp;000 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
