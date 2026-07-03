(function(){
  const container = document.getElementById('scene-container');
  if (!container) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 1.4, 4.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf8fbfd, 1);
  container.appendChild(renderer.domElement);

  scene.background = new THREE.Color(0xf8fbfd);

  const ambient = new THREE.HemisphereLight(0xf8f5ef, 0xdad1c4, 0.72);
  scene.add(ambient);
  const directional = new THREE.DirectionalLight(0xfef6e8, 0.95);
  directional.position.set(4.5, 10, 4.5);
  directional.castShadow = true;
  directional.shadow.mapSize.set(2048, 2048);
  scene.add(directional);

  const fillLight = new THREE.DirectionalLight(0xf7e9d8, 0.44);
  fillLight.position.set(-3, 4, -2);
  scene.add(fillLight);

  const group = new THREE.Group();
  group.scale.set(1.2, 1.2, 1.2);

  function createBook(width, height, depth, coverColor, pageColor) {
    const book = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.25, metalness: 0.08 });
    const pagesMat = new THREE.MeshStandardMaterial({ color: pageColor, roughness: 0.9, metalness: 0.05 });
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0xe7edf9, roughness: 0.9, metalness: 0.02 });

    const cover = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), coverMat);
    cover.castShadow = true;
    cover.receiveShadow = true;
    book.add(cover);

    const pages = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, height * 0.82, depth * 0.76), pagesMat);
    pages.position.z = 0.035;
    pages.position.y = -0.02;
    pages.castShadow = true;
    pages.receiveShadow = true;
    book.add(pages);

    const pageTop = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.012, depth * 0.76), edgeMat);
    pageTop.position.set(0, height * 0.42, 0.035);
    book.add(pageTop);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(depth * 0.85, height * 0.9, depth * 0.3), coverMat);
    spine.position.set(-width * 0.5 + depth * 0.15, 0, -depth * 0.2);
    spine.rotation.y = Math.PI / 2;
    book.add(spine);

    const label = new THREE.Mesh(new THREE.BoxGeometry(width * 0.15, height * 0.22, 0.02), new THREE.MeshStandardMaterial({ color: 0xffd27a, roughness: 0.35, metalness: 0.06 }));
    label.position.set((width / 2) - 0.08, 0, depth * 0.49);
    label.rotation.y = -0.05;
    book.add(label);

    return book;
  }

  function addPageTexture(book, width, height, depth) {
    const pageLines = new THREE.Group();
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xd9e4ff, roughness: 0.95, metalness: 0.02 });
    for (let i = 0; i < 6; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, 0.008, depth * 0.01), lineMat);
      line.position.set(0, height * 0.24 - i * 0.08, depth * 0.43);
      pageLines.add(line);
    }
    book.add(pageLines);
  }

  const colors = [0xff6b6b, 0x17c3b2, 0x845ec2, 0xffb703];
  const bookSizes = [
    [1.4, 1.05, 0.2],
    [1.16, 0.86, 0.18],
    [0.92, 0.72, 0.16],
    [1.28, 0.96, 0.19]
  ];

  bookSizes.forEach((size, index) => {
    const book = createBook(size[0], size[1], size[2], colors[index], 0xf6f9ff);
    addPageTexture(book, size[0], size[1], size[2]);
    book.position.set((index - 1.5) * 0.85, 0.08 + index * 0.04, -0.15 + index * -0.08);
    book.rotation.set(-0.22 + index * 0.04, 0.16 - index * 0.13, 0.06);
    group.add(book);
  });

  const openBook = new THREE.Group();
  const openCoverMat = new THREE.MeshStandardMaterial({ color: 0xffd9b1, roughness: 0.35, metalness: 0.08 });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.9, metalness: 0.02 });
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.82), pageMat);
  const rightPage = leftPage.clone();
  leftPage.position.set(-0.24, 0, 0);
  leftPage.rotation.set(0, 0.1, 0.04);
  rightPage.position.set(0.24, 0, 0);
  rightPage.rotation.set(0, -0.1, -0.02);
  const spineCover = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.82), openCoverMat);
  spineCover.position.set(0, -0.02, 0);
  const leftLine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.008, 0.02), new THREE.MeshStandardMaterial({ color: 0xd9e4ff, roughness: 0.95, metalness: 0.01 }));
  leftLine.position.set(-0.24, 0.12, 0.4);
  const rightLine = leftLine.clone();
  rightLine.position.set(0.24, 0.12, 0.4);
  const backCover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.86), new THREE.MeshStandardMaterial({ color: 0xd6c6b0, roughness: 0.35, metalness: 0.08 }));
  backCover.position.set(0, -0.04, -0.02);
  backCover.rotation.set(0, 0, 0.02);
  backCover.receiveShadow = true;
  leftPage.castShadow = true;
  rightPage.castShadow = true;
  spineCover.castShadow = true;
  openBook.add(backCover, leftPage, rightPage, spineCover, leftLine, rightLine);
  openBook.position.set(0, -0.08, 0.95);
  openBook.rotation.set(-0.32, 0.14, 0.08);
  group.add(openBook);

  const accent = new THREE.Group();
  const bookmark = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.24, 0.006),
    new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.28, metalness: 0.06 })
  );
  bookmark.position.set(0.95, 0.28, 0.18);
  bookmark.rotation.set(-0.42, 0.65, 0.22);
  accent.add(bookmark);

  const paperCorner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xf4f7ff, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
  );
  paperCorner.position.set(-0.95, 0.3, 0.2);
  paperCorner.rotation.set(-0.3, -0.17, 0.08);
  accent.add(paperCorner);

  const accentGlow = new THREE.PointLight(0xffb703, 0.9, 1.8, 2);
  accentGlow.position.set(0.95, 0.28, 0.18);
  accent.add(accentGlow);

  const subtleGlow = new THREE.PointLight(0xff6b6b, 0.6, 2.8, 2);
  subtleGlow.position.set(-0.85, 0.18, 0.22);
  accent.add(subtleGlow);

  const glowSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.2 })
  );
  glowSphere.position.copy(accentGlow.position);
  accent.add(glowSphere);

  const blueHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.14 })
  );
  blueHalo.position.set(-0.85, 0.18, 0.22);
  accent.add(blueHalo);

  accent.name = 'accentGroup';
  group.add(accent);

  scene.add(group);

  const outline = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.04, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xe7dfd4, transparent: true, opacity: 0.18 })
  );
  outline.rotation.x = Math.PI / 2;
  outline.position.y = -0.65;
  scene.add(outline);

  function createFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.5, 64),
      new THREE.MeshStandardMaterial({ color: 0xf2eee8, roughness: 0.95, metalness: 0.02, transparent: true, opacity: 0.24 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.9;
    scene.add(floor);
  }

  createFloor();

  const clock = new THREE.Clock();

  function onWindowResize(){
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  window.addEventListener('resize', onWindowResize);

  const mouse = { x: 0, y: 0 };
  container.addEventListener('pointermove', (e) => {
    const rect = container.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
  });

  function animate(){
    const t = clock.getElapsedTime();

    group.children.forEach((child, index) => {
      child.rotation.y += 0.003 + index * 0.0015;
      child.position.y = Math.sin(t * 0.9 + index * 0.6) * 0.08 + 0.12;
    });

    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.07;
    camera.position.y += (mouse.y * 0.9 + 1.4 - camera.position.y) * 0.07;
    camera.lookAt(0, 0.1, 0);
    const accentGroup = scene.getObjectByName('accentGroup');
    if (accentGroup) {
      const hover = Math.sin(t * 2.2) * 0.01;
      accentGroup.rotation.z = Math.sin(t * 1.4) * 0.08;
      accentGroup.position.y = 0.22 + hover;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  onWindowResize();
  animate();
})();
