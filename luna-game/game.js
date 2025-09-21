const config = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  physics: {
    default: "arcade",
    arcade: { gravity: { y: 500 }, debug: false }
  },
  scene: { preload, create, update },
  parent: "game-container"
};

let player, cursors, platforms, stars, score = 0, scoreText;
let moveLeft = false, moveRight = false, doJump = false;

const game = new Phaser.Game(config);

function preload() {
  this.load.image("sky", "https://labs.phaser.io/assets/skies/deep-space.jpg");
  this.load.image("ground", "https://labs.phaser.io/assets/sprites/platform.png");
  this.load.image("star", "https://labs.phaser.io/assets/demoscene/star.png");
  this.load.spritesheet("hero",
    "https://labs.phaser.io/assets/sprites/dude.png",
    { frameWidth: 32, frameHeight: 48 });
}

function create() {
  this.add.image(config.width/2, config.height/2, "sky").setScale(1.2);

  // Platforms
  platforms = this.physics.add.staticGroup();
  platforms.create(config.width/2, config.height-20, "ground").setScale(2).refreshBody();

  // Additional platforms
  platforms.create(600, 400, "ground");
  platforms.create(100, 250, "ground");
  platforms.create(750, 220, "ground");

  // Player
  player = this.physics.add.sprite(100, 450, "hero");
  player.setBounce(0.2);
  player.setCollideWorldBounds(true);

  // Animations
  this.anims.create({ key: "left", frames: this.anims.generateFrameNumbers("hero",{ start: 0, end:3 }), frameRate:10, repeat:-1 });
  this.anims.create({ key: "turn", frames:[{key:"hero",frame:4}], frameRate:20 });
  this.anims.create({ key:"right", frames:this.anims.generateFrameNumbers("hero",{ start:5,end:8 }), frameRate:10, repeat:-1 });

  this.physics.add.collider(player, platforms);

  // Stars
  stars = this.physics.add.group({ key:"star", repeat:11, setXY:{x:12, y:0, stepX:70} });
  stars.children.iterate(star => { star.setBounceY(Phaser.Math.FloatBetween(0.4,0.8)); });

  this.physics.add.collider(stars, platforms);
  this.physics.add.overlap(player, stars, collectStar, null, this);

  // Score
  scoreText = this.add.text(20, 20, "🌙 Luna — Score: 0", { fontSize: "24px", fill:"#fff" });

  cursors = this.input.keyboard.createCursorKeys();

  // Touch buttons
  document.getElementById("left").addEventListener("touchstart", ()=>moveLeft=true);
  document.getElementById("left").addEventListener("touchend", ()=>moveLeft=false);
  document.getElementById("right").addEventListener("touchstart", ()=>moveRight=true);
  document.getElementById("right").addEventListener("touchend", ()=>moveRight=false);
  document.getElementById("jump").addEventListener("touchstart", ()=>doJump=true);
  document.getElementById("jump").addEventListener("touchend", ()=>doJump=false);
}

function update() {
  player.setVelocityX(0);

  if(cursors.left.isDown || moveLeft) {
    player.setVelocityX(-200);
    player.anims.play("left", true);
  } else if(cursors.right.isDown || moveRight) {
    player.setVelocityX(200);
    player.anims.play("right", true);
  } else { player.anims.play("turn"); }

  if((cursors.up.isDown || doJump) && player.body.touching.down) {
    player.setVelocityY(-400);
  }
}

function collectStar(player, star) {
  star.disableBody(true,true);
  score += 10;
  scoreText.setText("🌙 Luna — Score: " + score);
}
