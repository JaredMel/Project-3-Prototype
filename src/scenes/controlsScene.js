import { GAME, MUSIC_CONFIG } from '../Breakout_consts.js';

export default class Controls extends Phaser.Scene {
    constructor() {
        super('controlsScene');
    }
    init(data) {
        this.fromPause = data.fromPause || 'false';
    }

    create() {
        // CSS for the Headers
        let headerConfig = {
            fontFamily: "Courier",
            fontSize: "48px",
            color: "#00FF00",
            align: "center",
            padding: { top: 5, bottom: 5 },
            fixedWidth: 0
        }
        let bodyConfig = {
            fontFamily: "Courier",
            fontSize: "32px",
            color: "#FFFFFF",
            align: "center",
            padding: { top: 5, bottom: 5 },
            fixedWidth: 0
        }

        // ANIMATION
        this.anims.create({
            key: 'mushroomAnim',
            frames: [
                { key: 'mushroom1', duration: 500 },
                { key: 'mushroom2', duration: 500 },
                { key: 'mushroom3', duration: 500 },
            ],
            frameRate: 10,
            repeat: -1
        });


        // Common Use Variables
        let centerwidth = GAME.width / 2;
        let centerheight = GAME.height / 2;
        this.gameOver = false;

        // CONTROLS
        this.sceneTitle = this.add.text(centerwidth, centerheight - 375, 'Controls', headerConfig)
            .setOrigin(0.5);
        this.controlsTxt = this.add.text(centerwidth, centerheight - 300,
            'Move with \n WASD or Arrow Keys',
            bodyConfig).setOrigin(0.5);

        // SCORING
        this.scoreHeader = this.add.text(centerwidth, centerheight - 175, 'Goal', headerConfig)
            .setOrigin(0.5);
        this.scoreTxt = this.add.text(centerwidth, centerheight - 75,
            'Eat mushrooms for points! \n \n Balls will amputate you, \n Dont lose your head!',
            bodyConfig).setOrigin(0.5);

        // TYPES
        this.typesHeader = this.add.text(centerwidth, centerheight + 75, ' Mushrooms Types', headerConfig)
            .setOrigin(0.5);
        // Normal Mushroom Sprite
        const normalMushroom = this.add.sprite(centerwidth - 205, centerheight + 135, 'mushroom1')
            .setScale(2).setOrigin(0.5).setTint(0x00FFFF);
        normalMushroom.anims.play('mushroomAnim');
        this.normalMushroomTxt = this.add.text(centerwidth + 1, centerheight + 160,
            '10pts - Normal \n\n Balls destroy them in 3 hits',
            bodyConfig).setOrigin(0.5);

        // Power Mushroom Sprite
        const purpleMushroom = this.add.sprite(centerwidth - 205, centerheight + 275, 'mushroom1')
            .setScale(2).setOrigin(0.5).setTint(0xb04dff);
        this.purpleMushroomTxt = this.add.text(centerwidth + 1, centerheight + 325,
            '50pts - Purple \n\n Ball spawns another Ball \n\n You are indestructable',
            bodyConfig).setOrigin(0.5);

        //define keys
        this.keySPACE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keySPACE)) {
            this.sound.play('click', MUSIC_CONFIG);
            if(this.fromPause === 'true') {
                this.scene.stop();
                this.scene.setVisible(true, 'playScene');
                this.scene.resume('playScene');
            } else {
                this.scene.start('playScene');
            }
        }
    }

}