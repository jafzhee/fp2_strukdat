function hitungJarakMeter(lat1, lng1, lat2, lng2) {
  const radiusBumi = 6371000;

  const deltaLat = (lat2 - lat1) * Math.PI / 180;
  const deltaLng = (lng2 - lng1) * Math.PI / 180;
  const lat1Radian = lat1 * Math.PI / 180;
  const lat2Radian = lat2 * Math.PI / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Radian) * Math.cos(lat2Radian) *
    Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const jarakMeter = Math.round(radiusBumi * c);

  return jarakMeter;
}

function buatGraph(lokasiList, jalanList) {
  const graph = {};
  const kamusLokasi = {};

  for (let i = 0; i < lokasiList.length; i++) {
    const lokasi = lokasiList[i];
    graph[lokasi.id] = [];
    kamusLokasi[lokasi.id] = lokasi;
  }

  for (let i = 0; i < jalanList.length; i++) {
    const idA = jalanList[i][0];
    const idB = jalanList[i][1];

    const lokasiA = kamusLokasi[idA];
    const lokasiB = kamusLokasi[idB];

    if (lokasiA && lokasiB) {
      const jarak = hitungJarakMeter(
        lokasiA.lat,
        lokasiA.lng,
        lokasiB.lat,
        lokasiB.lng
      );

      graph[idA].push({ ke: idB, jarak: jarak });
      graph[idB].push({ ke: idA, jarak: jarak });
    }
  }

  return graph;
}

function bfs(graph, titikAwal) {
  if (!graph[titikAwal]) {
    return [];
  }

  const antrean = [];
  const sudahDikunjungi = {};
  const hasilUrutan = [];

  antrean.push(titikAwal);
  sudahDikunjungi[titikAwal] = true;

  while (antrean.length > 0) {
    const nodeSekarang = antrean.shift();
    hasilUrutan.push(nodeSekarang);

    const daftarTetangga = graph[nodeSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idTetangga]) {
        sudahDikunjungi[idTetangga] = true;
        antrean.push(idTetangga);
      }
    }
  }

  return hasilUrutan;
}

function dfs(graph, titikAwal) {
  if (!graph[titikAwal]) {
    return [];
  }

  const sudahDikunjungi = {};
  const hasilUrutan = [];

  function telusuri(idNode) {
    sudahDikunjungi[idNode] = true;
    hasilUrutan.push(idNode);

    const daftarTetangga = graph[idNode];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idTetangga]) {
        telusuri(idTetangga);
      }
    }
  }

  telusuri(titikAwal);
  return hasilUrutan;
}

function semuaTerhubung(graph, titikAwal, daftarTujuan) {
  if (!titikAwal || !graph[titikAwal]) {
    return false;
  }

  const nodeTerjangkau = bfs(graph, titikAwal);

  const kamusTerjangkau = {};
  for (let i = 0; i < nodeTerjangkau.length; i++) {
    kamusTerjangkau[nodeTerjangkau[i]] = true;
  }

  let daftarCek = daftarTujuan;
  if (!daftarCek) {
    daftarCek = Object.keys(graph);
  }

  for (let i = 0; i < daftarCek.length; i++) {
    const idTujuan = daftarCek[i];
    if (!kamusTerjangkau[idTujuan]) {
      return false; 
    }
  }

  return true;
}

function dijkstra(graph, asal, tujuan) {
  if (!graph[asal] || !graph[tujuan]) {
    return { jarak: Infinity, jalur: [] };
  }

  const daftarNode = Object.keys(graph);
  const jarakTerpendek = {};  
  const nodeSebelumnya = {};  
  const sudahSelesai = {};    

  for (let i = 0; i < daftarNode.length; i++) {
    const id = daftarNode[i];
    jarakTerpendek[id] = Infinity;
    nodeSebelumnya[id] = null;
    sudahSelesai[id] = false;
  }
  jarakTerpendek[asal] = 0;

  for (let langkah = 0; langkah < daftarNode.length; langkah++) {
    let nodeTerdekat = null;
    let jarakMinimum = Infinity;

    for (let i = 0; i < daftarNode.length; i++) {
      const idNode = daftarNode[i];
      if (!sudahSelesai[idNode] && jarakTerpendek[idNode] < jarakMinimum) {
        jarakMinimum = jarakTerpendek[idNode];
        nodeTerdekat = idNode;
      }
    }

    if (nodeTerdekat === null || nodeTerdekat === tujuan) {
      break;
    }

    sudahSelesai[nodeTerdekat] = true;

    const daftarTetangga = graph[nodeTerdekat];
    for (let j = 0; j < daftarTetangga.length; j++) {
      const idTetangga = daftarTetangga[j].ke;
      const bobotJalan = daftarTetangga[j].jarak;

      if (!sudahSelesai[idTetangga]) {
        const jarakLewatSini = jarakTerpendek[nodeTerdekat] + bobotJalan;

        if (jarakLewatSini < jarakTerpendek[idTetangga]) {
          jarakTerpendek[idTetangga] = jarakLewatSini;
          nodeSebelumnya[idTetangga] = nodeTerdekat;
        }
      }
    }
  }

  if (jarakTerpendek[tujuan] === Infinity) {
    return { jarak: Infinity, jalur: [] };
  }

  const jalurMundur = [];
  let posisi = tujuan;
  while (posisi !== null) {
    jalurMundur.push(posisi);
    posisi = nodeSebelumnya[posisi];
  }

  const jalur = [];
  for (let i = jalurMundur.length - 1; i >= 0; i--) {
    jalur.push(jalurMundur[i]);
  }

  return {
    jarak: jarakTerpendek[tujuan],
    jalur: jalur
  };
}

function ruteSesuaiUrutan(graph, titikAwal, daftarTujuan) {
  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  for (let i = 0; i < daftarTujuan.length; i++) {
    const tujuanBerikutnya = daftarTujuan[i];

    const hasilDijkstra = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

    if (hasilDijkstra.jarak === Infinity) {
      return {
        urutan: urutan,
        ruas: ruas,
        total: Infinity
      };
    }

    ruas.push({
      dari: posisiSekarang,
      ke: tujuanBerikutnya,
      jarak: hasilDijkstra.jarak,
      jalur: hasilDijkstra.jalur
    });

    total = total + hasilDijkstra.jarak;
    urutan.push(tujuanBerikutnya);
    posisiSekarang = tujuanBerikutnya;
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

function ruteGreedy(graph, titikAwal, daftarTujuan) {
  const belumDikunjungi = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    belumDikunjungi.push(daftarTujuan[i]);
  }

  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  while (belumDikunjungi.length > 0) {
    let indeksTerdekat = -1;
    let hasilTerbaik = null;
    let jarakTerpendek = Infinity;

    for (let i = 0; i < belumDikunjungi.length; i++) {
      const kandidat = belumDikunjungi[i];
      const hasilDijkstra = dijkstra(graph, posisiSekarang, kandidat);

      if (hasilDijkstra.jarak < jarakTerpendek) {
        jarakTerpendek = hasilDijkstra.jarak;
        indeksTerdekat = i;
        hasilTerbaik = hasilDijkstra;
      }
    }

    if (indeksTerdekat === -1) {
      return {
        urutan: urutan,
        ruas: ruas,
        total: Infinity
      };
    }

    const tujuanTerpilih = belumDikunjungi[indeksTerdekat];

    ruas.push({
      dari: posisiSekarang,
      ke: tujuanTerpilih,
      jarak: hasilTerbaik.jarak,
      jalur: hasilTerbaik.jalur
    });

    total = total + hasilTerbaik.jarak;
    urutan.push(tujuanTerpilih);
    posisiSekarang = tujuanTerpilih;

    belumDikunjungi.splice(indeksTerdekat, 1);
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

function ruteTerpendek(graph, titikAwal, daftarTujuan) {
  const tujuan = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    if (daftarTujuan[i] !== titikAwal && tujuan.indexOf(daftarTujuan[i]) === -1) {
      tujuan.push(daftarTujuan[i]);
    }
  }

  if (!graph[titikAwal]) {
    return { urutan: [titikAwal], ruas: [], total: Infinity };
  }

  if (tujuan.length === 0) {
    return { urutan: [titikAwal], ruas: [], total: 0 };
  }

  const jumlahTujuan = tujuan.length;
  const jumlahMask = 1 << jumlahTujuan;
  const ukuran = jumlahMask * jumlahTujuan;
  const jarak = new Float64Array(ukuran);
  const sebelumnya = new Int16Array(ukuran);
  jarak.fill(Infinity);
  sebelumnya.fill(-2);

  const hasilAntarLokasi = [];
  const sumber = [titikAwal].concat(tujuan);
  for (let i = 0; i < sumber.length; i++) {
    hasilAntarLokasi[i] = [];
    for (let j = 0; j < jumlahTujuan; j++) {
      hasilAntarLokasi[i][j] = dijkstra(graph, sumber[i], tujuan[j]);
    }
  }

  for (let i = 0; i < jumlahTujuan; i++) {
    const mask = 1 << i;
    const hasil = hasilAntarLokasi[0][i];
    jarak[mask * jumlahTujuan + i] = hasil.jarak;
    sebelumnya[mask * jumlahTujuan + i] = -1;
  }

  for (let mask = 1; mask < jumlahMask; mask++) {
    for (let akhir = 0; akhir < jumlahTujuan; akhir++) {
      if ((mask & (1 << akhir)) === 0) {
        continue;
      }

      const jarakSaatIni = jarak[mask * jumlahTujuan + akhir];
      if (jarakSaatIni === Infinity) {
        continue;
      }

      for (let berikutnya = 0; berikutnya < jumlahTujuan; berikutnya++) {
        const bitBerikutnya = 1 << berikutnya;
        if ((mask & bitBerikutnya) !== 0) {
          continue;
        }

        const maskBaru = mask | bitBerikutnya;
        const indeksBaru = maskBaru * jumlahTujuan + berikutnya;
        const jarakBaru =
          jarakSaatIni + hasilAntarLokasi[akhir + 1][berikutnya].jarak;

        if (jarakBaru < jarak[indeksBaru]) {
          jarak[indeksBaru] = jarakBaru;
          sebelumnya[indeksBaru] = akhir;
        }
      }
    }
  }

  const maskPenuh = jumlahMask - 1;
  let akhirTerbaik = -1;
  let jarakTerbaik = Infinity;
  for (let i = 0; i < jumlahTujuan; i++) {
    const jarakAkhir = jarak[maskPenuh * jumlahTujuan + i];
    if (jarakAkhir < jarakTerbaik) {
      jarakTerbaik = jarakAkhir;
      akhirTerbaik = i;
    }
  }

  if (akhirTerbaik === -1) {
    return { urutan: [titikAwal], ruas: [], total: Infinity };
  }

  const urutanTujuan = [];
  let mask = maskPenuh;
  let akhir = akhirTerbaik;
  while (akhir !== -1) {
    urutanTujuan.push(akhir);
    const indeks = mask * jumlahTujuan + akhir;
    const idSebelumnya = sebelumnya[indeks];
    mask ^= 1 << akhir;
    akhir = idSebelumnya;
  }
  urutanTujuan.reverse();

  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;
  let indeksSumber = 0;
  for (let i = 0; i < urutanTujuan.length; i++) {
    const indeksTujuan = urutanTujuan[i];
    const hasil = hasilAntarLokasi[indeksSumber][indeksTujuan];
    const tujuanBerikutnya = tujuan[indeksTujuan];

    ruas.push({
      dari: urutan[urutan.length - 1],
      ke: tujuanBerikutnya,
      jarak: hasil.jarak,
      jalur: hasil.jalur
    });
    urutan.push(tujuanBerikutnya);
    total += hasil.jarak;
    indeksSumber = indeksTujuan + 1;
  }

  return { urutan: urutan, ruas: ruas, total: total };
}

function buatPohon(graph, titikAwal) {
  if (!graph[titikAwal]) {
    return null;
  }

  const antrean = [];
  const sudahDikunjungi = {};
  const kamusNodePohon = {}; 

  const akar = {
    id: titikAwal,
    induk: null,
    anak: []
  };
  kamusNodePohon[titikAwal] = akar;
  sudahDikunjungi[titikAwal] = true;
  antrean.push(titikAwal);

  while (antrean.length > 0) {
    const idInduk = antrean.shift();
    const nodeInduk = kamusNodePohon[idInduk];
    const daftarTetangga = graph[idInduk];

    for (let i = 0; i < daftarTetangga.length; i++) {
      const idAnak = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idAnak]) {
        sudahDikunjungi[idAnak] = true;

        const nodeAnak = {
          id: idAnak,
          induk: idInduk,
          anak: []
        };

        nodeInduk.anak.push(nodeAnak);
        kamusNodePohon[idAnak] = nodeAnak;
        antrean.push(idAnak);
      }
    }
  }

  return akar;
}
