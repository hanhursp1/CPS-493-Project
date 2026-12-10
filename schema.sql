CREATE TABLE IF NOT EXISTS User (
	id INT NOT NULL UNIQUE PRIMARY KEY AUTO_INCREMENT,
	username CHAR(32) NOT NULL UNIQUE,
	email CHAR(64) NOT NULL,
	passwordHash TEXT(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS Pet (
	id INT NOT NULL UNIQUE PRIMARY KEY AUTO_INCREMENT,
	ownerID INT NOT NULL,
	name VARCHAR(64) NOT NULL,
	-- Unix timestamp of this pet's creation
	timeBorn BIGINT,
	CONSTRAINT ownerFK FOREIGN KEY(ownerID) REFERENCES User(id)
);

CREATE TABLE IF NOT EXISTS PetHunger (
	petID INT NOT NULL UNIQUE,
	-- Value between 0 and 1000 determining how hungry this pet is,
	-- with 0 being full and 1000 being starving
	hunger INT NOT NULL,
	-- Unix timestamp when last fed
	lastFed BIGINT NOT NULL,
	-- Rate at which this pet gains hunger, in seconds per hunger value
	hungerRate INT NOT NULL,
	CONSTRAINT petFK FOREIGN KEY(petID) REFERENCES Pet(id)
);

-- CREATE TABLE IF NOT EXISTS PetStats (
-- 	petID INT NOT NULL UNIQUE,
-- 	-- Unix timestamp when last fed
-- 	lastFed BIGINT,
-- 	-- Time it takes for this pet to starve
-- 	hungerRate FLOAT,
-- 	-- Absolute
-- 	CONSTRAINT petFK FOREIGN KEY(petID) REFERENCES Pet(id)
-- );

CREATE TABLE IF NOT EXISTS PetAppearance (
	petID INT NOT NULL UNIQUE,
	speciesID CHAR(32) NOT NULL,
	mainColor INT NOT NULL,
	secondaryColor INT NOT NULL,
	variant INT NOT NULL DEFAULT(0),
	CONSTRAINT petFK FOREIGN KEY(petID) REFERENCES Pet(id)
);