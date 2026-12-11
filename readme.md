## What is this?

The goal of this site is to be a 2000s style virtual pet website in the style/spirit of something like neopets. Users will be able to register and login, create new pets, view and share their pets, and later down the line they may even be able to play games with them. In typical fashion with me and my autism, the pets will be dinosaurs, and the whole website will take on a fossil motif.

This is not meant to be a serious project, the goal is to create an early web 2.0 style site with basic dynamic content and ultimately fulfil the needs of the assignment.

## Database Implementation

This project uses MariaDB, a fork of MySQL

The tabled that have been implemented are: `User`, `Pet`, `PetAppearance`, and `Species`

`User` contains users, `Pet` contains pets which are owned by users, `PetAppearance` contains the appearances of each pet, and `Species` contains all possible species that a pet can be.

Creation of the database

![Database creation](/Assignment/DatabaseCreation/DatabaseCreation.png)

Creation of the `User` table

![User creation](/Assignment/DatabaseCreation/CreateUser.png)

Creation of the `Pet` table

![Pet creation](/Assignment/DatabaseCreation/CreatePet.png)

Failure to create the `PetAppearance` table, because it is dependent on the `Species` table. The `Species` table is then created first

![PetAppearance creation failure and Species creation](/Assignment/DatabaseCreation/CreateSpecies.png)

Creation of `PetAppearance` after successfully creating `Species`

![PetAppearance creation](/Assignment/DatabaseCreation/CreatePetAppearance.png)

All created tables listed

![Table list](/Assignment/DatabaseCreation/ShowTables.png)

Description of table `User`

![User description](/Assignment/DatabaseCreation/DescribeUser.png)

## How to run

### Step 1: Setting Up MariaDB or MySQL

This will vary based on your OS. For me, I followed the following steps on Arch Linux

1.1: Installing MariaDB

Execute the following command: `sudo pacman -S mariadb`

Enter your password when prompted

1.2: Activate MariaDB

Execute the following command to finish setting up MariaDB: `sudo mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql`

Then, enable the daemon with `sudo systemctl start mariadb` (You may need to do this every time you reboot)

1.3: Create database

Log into maria db: `mariadb -u root -p` and enter the password

Create the database with the `CREATE DATABASE {Databse Name};` command

If you encounter any problems with this, or you need to reset the root password (which I needed to do a few times) consult the [Arch wiki](https://wiki.archlinux.org/title/MariaDB#Troubleshooting)

### Step 2: Setting up the repository

2.1: Clone the repository with `git clone`

2.2: Install the required packages with `npm i`

2.3: Fill out the appropriate information in your .env file. An example config would be:

`
MYSQL_HOST = "localhost"
MYSQL_USERNAME = "root"
MYSQL_PSWD = "{Your Password}"
MYSQL_DB = "{Database Name}"
`

### Step 3: Run the project

3.1: Run the command: `npm run dev`

Connect to the frontend at `http://localhost:3000/`

## Improvements that could be made

Honestly, I'd rewrite the entire frontend in typescript with something like vue or svelte or react, and maybe also rewrite the backend with something like actix-web. I feel as though the dynamic typing aspect of javascript meant I spent a lot more time debugging obscure bugs and looking for spelling mistakes than I did actually writing code, and with my fat fingers that meant a LOT of time having to find spelling mistakes.

Also, everything is still uses placeholder assets. I was hoping I'd have the drive to make some actual art myself but I never got around to it. I was hoping to have customizable pets with unique colors and complex layering and rendering effects, and every time the user adopts a pet they'd have a unique set of traits. I'm not entirely sure how to achieve custom routing through a plain HTML frontend, though I could probably implement it using express to serve template pages instead of just having every page be static.