//======Q1, Q2
d3.csv("data/data.csv", d => ({
  MaMatHang: d.MaMatHang,
  TenMatHang: d.TenMatHang,
  MatHang: `[${d.MaMatHang}] ${d.TenMatHang}`,
  MaNhomHang: d.MaNhomHang,
  TenNhomHang: d.TenNhomHang,
  NhomHang: `[${d.MaNhomHang}] ${d.TenNhomHang}`,
  ThanhTien: +d.ThanhTien
})).then(function(data) {

  // Q1: Doanh số bán theo mặt hàng
  const doanhSoTheoMatHang = Array.from(
    d3.rollup(data, 
      v => ({
        DoanhSo: d3.sum(v, d => d.ThanhTien),
        Nhom: v[0].NhomHang }),
      d => d.MatHang),
    ([key, obj]) => ({ key, value: obj.DoanhSo, NhomHang: obj.Nhom })
  ).sort((a, b) => b.value - a.value);

  BarChartQ1_Q2(doanhSoTheoMatHang, "#chart1");

  // Q2: Doanh số bán hàng theo nhóm hàng
  const doanhSoTheoNhom = Array.from(
    d3.rollup(data, 
      v => ({ 
        DoanhSo: d3.sum(v, d => d.ThanhTien),
        Nhom: v[0].NhomHang }),
      d => d.NhomHang
    ),
    ([key, obj]) => ({ key, value: obj.DoanhSo, NhomHang: obj.Nhom })
  ).sort((a, b) => b.value - a.value);

  BarChartQ1_Q2(doanhSoTheoNhom, "#chart2");
});


function BarChartQ1_Q2(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 250, bottom: 30, left: 250 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const y = d3.scaleBand()
    .domain(data.map(d => d.key))
    .range([0, height])
    .padding(0.1);

  const x = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.value)])
    .range([0, width]);

  const xAxis = d3.axisBottom(x)
  .tickFormat(d => d3.format(",.0f")(d / 1e6) + "M");

  const yAxis = d3.axisLeft(y);

  svg.append("g").call(yAxis);
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);
  
  const color = d3.scaleOrdinal()
                .domain([...new Set(data.map(d => d.NhomHang))])
                .range(d3.schemeCategory10);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("y", d => y(d.key))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", d => x(d.value))
    .attr("fill", d => color(d.NhomHang))
    .append("title")
    .text(d => `${d.key} \n Doanh số: ${d3.format(",.0f")(d.value/1000000)} triệu VND`);

  svg.selectAll("text.label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.value) + 5)
    .attr("y", d => y(d.key) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .attr("fill", "black")
    .text(d => `${d3.format(",.0f")(d.value/1000000)} triệu VND`);

  const legend = svg.append("g")
    .attr("transform", `translate(${width + 100}, 0)`); // đặt bên phải chart

  const legendItem = legend.selectAll("g")
    .data(color.domain())
    .enter()
    .append("g")
    .attr("transform", (d, i) => `translate(0, ${i * 20})`); // khoảng cách từng item

  legendItem.append("rect")
    .attr("width", 12)
    .attr("height", 12)
    .attr("fill", d => color(d));

  legendItem.append("text")
    .attr("x", 16)
    .attr("y", 6)
    .attr("dy", "0.35em")
    .attr("font-size", "12px")
    .text(d => d);


}

//=====================// Q3: Doanh số bán hàng theo tháng

d3.csv("data/data.csv", d => ({
  ThanhTien: +d.ThanhTien,
  SL: +d.SL,
  ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)
})).then(function(data) {

  const doanhSoTheoThang = Array.from(
    d3.rollup(data, 
      v => ({
        DoanhSo: d3.sum(v, d => d.ThanhTien),
        SoLuong: d3.sum(v, d => d.SL)
      }),
      d => `Tháng ${(d.ThoiGianTaoDon.getMonth() + 1).toString().padStart(2, "0")}`), 
        ([key, obj]) => ({
      Thang: key,
      DoanhSo: obj.DoanhSo,
      SoLuong: obj.SoLuong
    })
  ).sort((a, b) => d3.ascending(a.Thang, b.Thang));

  BarChartQ3(doanhSoTheoThang, "#chart3");
})

function BarChartQ3(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 50, left: 100 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(data.map(d => d.Thang))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.DoanhSo)])
    .range([height, 0]);

  const yAxis = d3.axisLeft(y)
    .tickFormat(d => {
      if (d >= 1e6) {
        return d3.format(",.0f")(d / 1e6) + "M";
      } else if (d >= 1e3) {
        return d3.format(",.0f")(d / 1e3) + "K";
      } else {
        return d3.format(",.0f")(d); 
      }
    });

  const xAxis = d3.axisBottom(x);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);

  svg.append("g")
    .call(yAxis);

  const color = d3.scaleOrdinal()
  .domain(data.map(d => d.Thang)) 
  .range(d3.schemeTableau10);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("fill", d => color(d.Thang)) 
    .attr("x", d => x(d.Thang))
    .attr("y", d => y(d.DoanhSo))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.DoanhSo)) 
    .append("title")
    .text(d => `${d.Thang}\nDoanh số: ${d3.format(",.0f")(d.DoanhSo / 1e6)} triệu VND \nSố lượng: ${d3.format(",")(d.SoLuong)} SKUs`);

  svg.selectAll("text.label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.Thang) + x.bandwidth() / 2)
    .attr("y", d => y(d.DoanhSo) - 5)
    .attr("text-anchor", "middle")
    .text(d => `${d3.format(",.0f")(d.DoanhSo / 1e6)} triệu VND`);

}


//==================Q4: Doanh số bán hàng trung bình theo Ngày trong tuần

function ThuTrongTuan(Ngay) {
  const days = [
    "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư",
    "Thứ Năm", "Thứ Sáu", "Thứ Bảy"
  ];
  return days[Ngay.getDay()];
}

const ThuTu = [
  "Thứ Hai", "Thứ Ba", "Thứ Tư",
  "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"
];

d3.csv("data/data.csv", d => ({
  ThanhTien: +d.ThanhTien,
  SL: +d.SL,
  ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)
})).then(function(data) {

  const DoanhSoTBNgayTrongTuan = Array.from(
    d3.rollup(
      data,
      v => {
        const TongDoanhSo = d3.sum(v, d => d.ThanhTien);
        const SoNgay = new Set(v.map(d => d.ThoiGianTaoDon.toDateString())).size;
        return TongDoanhSo / SoNgay;
      },
      d => ThuTrongTuan(d.ThoiGianTaoDon)
    ),
    ([key, value]) => ({ key, value })
  ).sort((a, b) => ThuTu.indexOf(a.key) - ThuTu.indexOf(b.key));
  BarChartQ4(DoanhSoTBNgayTrongTuan, "#chart4");
})


function BarChartQ4(data, selector, title) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 50, left: 100 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(data.map(d => d.key))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.value)])
    .range([height, 0]);

  const yAxis = d3.axisLeft(y)
    .tickFormat(d => {
      if (d >= 1e6) {
        return d3.format(",.0f")(d / 1e6) + "M";
      } else if (d >= 1e3) {
        return d3.format(",.0f")(d / 1e3) + "K";
      } else {
        return d3.format(",.0f")(d);
      }
    });
    
  const xAxis = d3.axisBottom(x);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);

  svg.append("g")
    .call(yAxis);

  
  const color = d3.scaleOrdinal()
  .domain(data.map(d => d.key)) 
  .range(d3.schemeTableau10);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("x", d => x(d.key))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.value))
    .attr("fill", d => color(d.key))
    .append("title")
    .text(d => `${d.key}\nDoanh số: ${d3.format(",.0f")(d.value)} VND`);

  svg.selectAll("text.label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.key) + x.bandwidth() / 2)
    .attr("y", d => y(d.value) - 5)
    .attr("text-anchor", "middle")
    .text(d => `${d3.format(",.0f")(d.value)} VND`);

}


//==================Q5: Doanh số bán hàng trung bình theo Ngày trong Tháng
d3.csv("data/data.csv", d => ({
  ThanhTien: +d.ThanhTien,
  ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)
})).then(function(data) {

  const DoanhSoTBNgayTrongThang = Array.from(
    d3.rollup(
      data,
      v => {
        const TongDoanhSo = d3.sum(v, d => d.ThanhTien);
        const SoNgay = new Set(v.map(d => d.ThoiGianTaoDon.toDateString())).size;
        return TongDoanhSo / SoNgay;
      },
      d => `Ngày ${(d.ThoiGianTaoDon.getDate()).toString().padStart(2, "0")}`),

    ([key, value]) => ({ key, value })
  ).sort((a, b) => d3.ascending(a.key, b.key));
  BarChartQ5(DoanhSoTBNgayTrongThang, "#chart5");
})

function BarChartQ5(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 50, left: 100 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(data.map(d => d.key))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.value)])
    .range([height, 0]);

  const yAxis = d3.axisLeft(y)
    .tickFormat(d => {
      if (d >= 1e6) {
        return d3.format(",.0f")(d / 1e6) + "M";
      } else if (d >= 1e3) {
        return d3.format(",.0f")(d / 1e3) + "K";
      } else {
        return d3.format(",.0f")(d); 
      }
    });

  const xAxis = d3.axisBottom(x);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis)
    .selectAll('text')
    .style("text-anchor", "end")      
    .attr("dx", "-0.8em")              
    .attr("dy", "0.5em")              
    .attr("transform", "rotate(-45)")

  svg.append("g")
    .call(yAxis);

  const color = d3.scaleOrdinal()
  .domain(data.map(d => d.key)) 
  .range(d3.schemeTableau10);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("fill", d => color(d.key))
    .attr("x", d => x(d.key))
    .attr("y", d => y(d.value))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.value))
    .append("title")
    .text(d => `${d.key}\nDoanh số: ${d3.format(",.1f")(d.value/1000000)} triệu VND`);

  svg.selectAll("text.label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.key) + x.bandwidth() / 2)
    .attr("y", d => y(d.value) - 5)
    .attr("text-anchor", "middle")
    .text(d => `${d3.format(",.1f")(d.value/1000000)} tr`);

}

//=======Q6: Doanh số bán hàng trung bình theo Khung giờ
d3.csv("data/data.csv", d => ({
  ThanhTien: +d.ThanhTien,
  ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)
})).then(function(data) {

  const DoanhSoTBKhungGio = Array.from(
    d3.rollup(
      data,
      v => {
        const TongDoanhSo = d3.sum(v, d => d.ThanhTien);
        const SoNgay = new Set(v.map(d => d.ThoiGianTaoDon.toDateString())).size;
        return TongDoanhSo / SoNgay;
      },
      d => {
        const hour = d.ThoiGianTaoDon.getHours();
        return `${hour.toString().padStart(2, "0")}:00-${hour.toString().padStart(2, "0")}:59`;
      }
    ),
    ([key, value]) => ({ key, value })
  ).sort((a, b) => d3.ascending(a.key, b.key));
  BarChartQ4(DoanhSoTBKhungGio, "#chart6");
})

//=========== Q7: Xác suất bán hàng theo nhóm hàng
d3.csv("data/data.csv", d => ({
  MaNhomHang: d.MaNhomHang,
  TenNhomHang: d.TenNhomHang,
  NhomHang: "[" + d.MaNhomHang + "] " + d.TenNhomHang,
  MaDonHang: d.MaDonHang
})).then(function(data) {
  const TongDonHang = new Set(data.map(d => d.MaDonHang)).size;

  const DonHangTheoNhom = d3.rollup(
    data,
    v => new Set(v.map(d => d.MaDonHang)).size,
    d => d.NhomHang
  );

  const XacSuatTheoNhom = Array.from(DonHangTheoNhom, ([key, value]) => ({
    key,
    value: value / TongDonHang  
  })).sort((a, b) => d3.descending(a.value, b.value));

  BarChartQ7(XacSuatTheoNhom, "#chart7");
});

function BarChartQ7(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 30, left: 250 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const y = d3.scaleBand()
    .domain(data.map(d => d.key))
    .range([0, height])
    .padding(0.1);

  const x = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.value)])
    .range([0, width]);

  const xAxis = 
      d3.axisBottom(x).ticks(5).tickFormat(d => d3.format(",.0f")(d*100) + "%");

  const yAxis = d3.axisLeft(y)

  svg.append("g").call(yAxis);
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);

  const color = d3.scaleOrdinal()
  .domain(data.map(d => d.key)) 
  .range(d3.schemeTableau10);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr('fill', d => color(d.key))
    .attr("y", d => y(d.key))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", d => x(d.value))
    .append("title")
    .text(d => `${d.key} \n Xác suất bán: ${d3.format(",.0f")(d.value*100)}%`);

  svg.selectAll("text.label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.value) + 5)
    .attr("y", d => y(d.key) + y.bandwidth() / 2)
    .text(d => `${d3.format(",.0f")(d.value*100)}%`);

}


//========Q8: Xác suất bán hàng theo nhóm hàng theo tháng

d3.csv("data/data.csv", d => ({
    MaNhomHang: d.MaNhomHang,
    TenNhomHang: d.TenNhomHang,
    NhomHang: `[${d.MaNhomHang}] ${d.TenNhomHang}`,
    MaDonHang: d.MaDonHang,
    ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)

  })).then(function(data) {

  const TongDonHangTheoThang = d3.rollup(
    data,
    v => new Set(v.map(d => d.MaDonHang)).size,
    d => `Tháng ${String(d.ThoiGianTaoDon.getMonth() + 1).padStart(2, "0")}` 
  );

  const DonHangTheoNhomThang = d3.rollup(
    data,
    v => new Set(v.map(d => d.MaDonHang)).size,
    d => `Tháng ${String(d.ThoiGianTaoDon.getMonth() + 1).padStart(2, "0")}`, //key1
    d => d.NhomHang //key2
  );


  const XacSuatTheoNhomThang = Array.from(DonHangTheoNhomThang, ([thang, nhomMap]) => {
    const tongThang = TongDonHangTheoThang.get(thang);
    return Array.from(nhomMap, ([nhomHang, count]) => ({
      Thang: thang,
      NhomHang: nhomHang,
      GiaTri: count / tongThang
    }));
  }).flat();

  XacSuatTheoNhomThang.sort((a, b) => d3.ascending(a.Thang, b.Thang));

  LineChartQ8(XacSuatTheoNhomThang, "#chart8");
});

function LineChartQ8(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 60, right: 150, bottom: 50, left: 80 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const months = Array.from(new Set(data.map(d => d.Thang)));
  const groups = Array.from(new Set(data.map(d => d.NhomHang)));

  const x = d3.scalePoint()
    .domain(months)
    .range([0, width])
    .padding(0.5);

  const y = d3.scaleLinear()
    .domain([d3.min(data, d => d.GiaTri)-0.05, d3.max(data, d => d.GiaTri)+0.05])
    .range([height, 0]);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .call(d3.axisLeft(y).tickFormat(d => `${d3.format(",.0f")(d*100)}%`));

  const color = d3.scaleOrdinal()
    .domain(groups)
    .range(d3.schemeCategory10);

  const dataByGroup = d3.group(data, d => d.NhomHang);

  for (const [group, values] of dataByGroup) {

    const line = d3.line()
      .x(d => x(d.Thang))
      .y(d => y(d.GiaTri));

    svg.append("path")
      .datum(values)
      .attr("fill", "none")
      .attr("stroke", color(group))
      .attr("stroke-width", 2)
      .attr("d", line);

    svg.selectAll(`.dot-${group}`)
      .data(values)
      .enter()
      .append("circle")
      .attr("cx", d => x(d.Thang))
      .attr("cy", d => y(d.GiaTri))
      .attr("r", 4)
      .attr("fill", color(group))
      .append("title")
      .text(d => `${group}\n${d.Thang}: ${d3.format(",.1f")(d.GiaTri * 100)}%`);
  }

  const legend = svg.selectAll(".legend")
    .data(groups)
    .enter()
    .append("g")
    .attr("transform", (d, i) => `translate(${width + 5}, ${i * 25})`);

  legend.append("rect")
    .attr("width", 12)
    .attr("height", 12)
    .attr("fill", d => color(d));

  legend.append("text")
    .attr("x", 24)
    .attr("y", 9)
    .attr("dy", "0.35em")
    .attr('font-size', '12px')
    .text(d => d);
}


//=====Q9: Xác suất bán hàng của Mặt hàng theo Nhóm hàng

d3.csv("data/data.csv", d => ({
    MaNhomHang: d.MaNhomHang,
    TenNhomHang: d.TenNhomHang,
    NhomHang: `[${d.MaNhomHang}] ${d.TenNhomHang}`,
    MaMatHang: d.MaMatHang,
    TenMatHang: d.TenMatHang,
    MatHang: `[${d.MaMatHang}] ${d.TenMatHang}`,   
    MaDonHang: d.MaDonHang
})).then(function(data) {

  const dataByGroup = d3.group(data, d => d.NhomHang);

  const XacSuat = Array.from(dataByGroup, ([TenNhom, CacMatHang]) => {
    const TongDonCacMatHang = new Set(CacMatHang.map(d => d.MaDonHang)).size;

    const DonMoiMatHang = d3.rollup(
      CacMatHang,
      v => new Set(v.map(d => d.MaDonHang)).size,
      d => d.MatHang
    );

    const XacSuatMH_NH = Array.from(DonMoiMatHang, ([TenMH, SoDon]) => ({
      MatHang: TenMH,
      XacSuat: SoDon / TongDonCacMatHang
    })).sort((a, b) => d3.descending(a.XacSuat, b.XacSuat));

    return {
      NhomHang: TenNhom,
      MatHangData: XacSuatMH_NH
    };
  });

  ChartsQ9(XacSuat, "#chart9");
});
function ChartsQ9(data, selector) {
  const container = d3.select(selector);

  data.forEach(i => {
    const chartdiv = container.append("div")
      .style("display", "inline-block")
      .style("vertical-align", "top")
      .style("margin", "20px");

    const width = 400, height = 300;
    const margin = { top: 50, right: 40, bottom: 50, left: 180 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = chartdiv.append("svg")
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const y = d3.scaleBand()
      .domain(i.MatHangData.map(d => d.MatHang))
      .range([0, innerHeight])
      .padding(0.2);

    const x = d3.scaleLinear()
      .domain([0, d3.max(i.MatHangData, d => d.XacSuat)])
      .nice()
      .range([0, innerWidth]);

    svg.append("g")
      .call(d3.axisLeft(y))
      .selectAll("text")
      .style("font-size", "10px");

    svg.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => `${(d3.format(".0f"))(d * 100)}%`))
      .selectAll("text")
      .style("font-size", "10px");

    svg.selectAll("rect")
      .data(i.MatHangData)
      .enter()
      .append("rect")
      .attr("y", d => y(d.MatHang))
      .attr("height", y.bandwidth())
      .attr("x", 0)
      .attr("width", d => x(d.XacSuat))
      .attr("fill", (d, i) => d3.schemeSet2[i % d3.schemeSet2.length])
      .append("title")
      .text(d => `${d.MatHang} \n Xác suất Bán/Nhóm hàng: ${d3.format(",.0f")(d.XacSuat*100)}%`);

    svg.selectAll("text.label")
      .data(i.MatHangData)
      .enter()
      .append("text")
      .attr("class", "label")
      .attr("x", d => x(d.XacSuat) + 5)
      .attr("y", d => y(d.MatHang) + y.bandwidth() / 2)
      .text(d => `${d3.format(",.1f")(d.XacSuat*100)}%`);

    svg.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", -15)
      .attr("text-anchor", "middle")
      .attr("font-size", "14px")
      .attr("font-weight", "bold")
      .style("fill", "#2c3e50")
      .text(i.NhomHang);
  });
}


//======Q10: Xác suất bán hàng của Mặt hàng theo Nhóm hàng
d3.csv("data/data.csv", d => ({
  MaNhomHang: d.MaNhomHang,
  TenNhomHang: d.TenNhomHang,
  NhomHang: `[${d.MaNhomHang}] ${d.TenNhomHang}`,
  MaMatHang: d.MaMatHang,
  TenMatHang: d.TenMatHang,
  MatHang: `[${d.MaMatHang}] ${d.TenMatHang}`,
  MaDonHang: d.MaDonHang,
  ThoiGianTaoDon: new Date(d.ThoiGianTaoDon)
})).then(function(data) {
  const dataByGroup = d3.group(data, d => d.NhomHang);

  const XacSuat = Array.from(dataByGroup, ([TenNhom, CacMatHang]) => {
    const TongDonTheoThang = d3.rollup(
      CacMatHang,
      v => new Set(v.map(d => d.MaDonHang)).size,
      d => `T${String(d.ThoiGianTaoDon.getMonth() + 1).padStart(2, "0")}`
    );

    const TongDonTheoMatHangThang = d3.rollup(
      CacMatHang,
      v => new Set(v.map(d => d.MaDonHang)).size,
      d => d.MatHang,
      d => `T${String(d.ThoiGianTaoDon.getMonth() + 1).padStart(2, "0")}`
    );

    const matHangData = Array.from(TongDonTheoMatHangThang, ([matHang, Thang_DonHang]) => {
      const values = Array.from(Thang_DonHang, ([thang, donHang]) => ({
        Thang: thang,
        XacSuat: donHang / TongDonTheoThang.get(thang)
      })).sort((a, b) => d3.ascending(a.Thang, b.Thang));

      return { MatHang: matHang, Values: values };
    });

    return { NhomHang: TenNhom, MatHangData: matHangData };
  });

  ChartsQ10(XacSuat, "#chart10");
});

function ChartsQ10(data, selector) {
  const container = d3.select(selector);

  data.forEach(group => {
    const chartdiv = container.append("div")
      .style("display", "inline-block")
      .style("vertical-align", "top")
      .style("margin", "20px");

    const width = 400, height = 300;
    const margin = { top: 30, right: 20, bottom: 40, left: 50 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = chartdiv.append("svg")
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([1, 12])
      .range([0, innerWidth]);

    const allValues = group.MatHangData.flatMap(d => d.Values);

    const y = d3.scaleLinear()
      .domain([
        d3.min(allValues, d => d.XacSuat) - 0.05,
        d3.max(allValues, d => d.XacSuat) + 0.05
      ])
      .nice()
      .range([innerHeight, 0]);

    svg.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(12).tickFormat(d => `T${String(d).padStart(2, "0")}`));

    svg.append("g")
      .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format(".0%")));

    const line = d3.line()
      .x(d => x(+d.Thang.slice(1))) 
      .y(d => y(d.XacSuat));

    group.MatHangData.forEach((matHangObj, i) => {
      svg.append("path")
        .datum(matHangObj.Values)
        .attr("fill", "none")
        .attr("stroke", d3.schemeCategory10[i % 10])
        .attr("stroke-width", 2)
        .attr("d", line);

      svg.selectAll(`.dot-${i}`)
        .data(matHangObj.Values)
        .enter()
        .append("circle")
        .attr("cx", d => x(+d.Thang.slice(1)))
        .attr("cy", d => y(d.XacSuat))
        .attr("r", 2)
        .attr("fill", d3.schemeCategory10[i % 10])
        .append("title")
        .text(d => `${d.Thang}\n${matHangObj.MatHang}\nXác suất: ${(d.XacSuat*100).toFixed(1)}%`);
    });

    svg.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", -15)
      .attr("text-anchor", "middle")
      .attr("font-size", "14px")
      .style("font-weight", "bold")
      .text(group.NhomHang);
  });
}

//=======Q11: Phân phối lượt mua hàng của khách hàng 

d3.csv("data/data.csv", d => ({
  MaKhachHang: d.MaKhachHang,
  MaDonHang: d.MaDonHang
})).then(function(data) {
  
  const donHangTheoKhach = d3.rollup(
    data,
    v => new Set(v.map(d => d.MaDonHang)).size,
    d => d.MaKhachHang
  );

  const Q11 = d3.rollup(
    Array.from(donHangTheoKhach.values()),
    v => v.length,
    d => d
  );

  const chartData = Array.from(Q11, ([LuotMua, SoKhachHang]) => ({
    LuotMua,
    SoKhachHang
  })).sort((a, b) => d3.ascending(a.LuotMua, b.LuotMua));

  BarChartQ11(chartData, "#chart11");
});

function BarChartQ11(data, selector) {
  const svgWidth = 1280, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 50, left: 100 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(data.map(d => d.LuotMua))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.SoKhachHang)])
    .nice()
    .range([height, 0]);

  const xAxis = d3.axisBottom(x);
  const yAxis = d3.axisLeft(y).tickFormat(d3.format(","));

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis);

  svg.append("g").call(yAxis);

  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("fill", "steelblue")
    .attr("x", d => x(d.LuotMua))
    .attr("y", d => y(d.SoKhachHang))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.SoKhachHang))
    .append("title")
    .text(d => `Lượt mua: ${d.LuotMua}\nSố khách hàng: ${d3.format(",")(d.SoKhachHang)}`);

}


//=======Q12: Phân phối mức chi tiêu khách hàng 
d3.csv("data/data.csv", d => ({
  MaKhachHang: d.MaKhachHang,
  ThanhTien: +d.ThanhTien
})).then(function(data) {
  
  const chiTheoKhach = d3.rollup(
    data,
    v => d3.sum(v, d => d.ThanhTien),
    d => d.MaKhachHang
  );

  const binSize = 50000;
  const bins = d3.rollup(
    Array.from(chiTheoKhach.values()),
    v => v.length,
    d => Math.floor(d / binSize) * binSize
  );

  const chartData = Array.from(bins, ([bin, SoKhachHang]) => ({
    Bin: bin,
    BinLabel: d3.format(".0f")(bin/1000) + "K",
    SoKhachHang
  })).sort((a, b) => d3.ascending(a.Bin, b.Bin));

  BarChartQ12(chartData, "#chart12");
});

function BarChartQ12(data, selector) {
  const svgWidth = 1400, svgHeight = 720;
  const margin = { top: 40, right: 100, bottom: 80, left: 100 };
  const width = svgWidth - margin.left - margin.right;
  const height = svgHeight - margin.top - margin.bottom;

  const svg = d3.select(selector)
    .attr("width", svgWidth)
    .attr("height", svgHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(data.map(d => d.BinLabel))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.SoKhachHang)])
    .nice()
    .range([height, 0]);

  const xAxis = d3.axisBottom(x).tickSizeOuter(0);
  const yAxis = d3.axisLeft(y).tickFormat(d3.format(","));

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(xAxis)
    .selectAll("text")
    .attr("transform", "rotate(90)")
    .attr("x", 10)
    .style("text-anchor", "start");

  svg.append("g").call(yAxis);

  const binSize = 50000;
  svg.selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.BinLabel))
    .attr("y", d => y(d.SoKhachHang))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.SoKhachHang))
    .append("title")
    .text(d => {
      const lower = d.Bin;
      const upper = d.Bin + binSize;
      return `Mức chi tiêu từ ${d3.format(",")(lower/1000)}K đến ${d3.format(",")(upper/1000)}K\nSố khách hàng: ${d3.format(",")(d.SoKhachHang)}`;
    });
}

