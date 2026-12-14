-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: kasirku_pos
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `action` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` bigint unsigned DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `properties` json DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `activity_logs_user_id_foreign` (`user_id`),
  KEY `activity_logs_action_index` (`action`),
  KEY `activity_logs_created_at_index` (`created_at`),
  CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,1,'auth.login','User',1,'Raka Pratama (Administrator) masuk ke sistem',NULL,'127.0.0.1','2026-12-14 05:27:17'),(2,1,'auth.logout','User',1,'Raka Pratama keluar dari sistem',NULL,'127.0.0.1','2026-12-14 05:29:58'),(3,2,'auth.login','User',2,'Siti Rahmawati (Kasir) masuk ke sistem',NULL,'127.0.0.1','2026-12-14 05:30:15'),(4,2,'transaction.completed','Transaction',31,'Transaksi TRX-20261214-0006 sebesar Rp 3.500','{\"total_amount\": 3500, \"payment_method\": \"cash\", \"transaction_number\": \"TRX-20261214-0006\"}','127.0.0.1','2026-12-14 05:30:40'),(5,2,'auth.login','User',2,'Siti Rahmawati (Kasir) masuk ke sistem',NULL,'127.0.0.1','2026-12-14 05:58:19'),(6,2,'auth.logout','User',2,'Grace Marentek keluar dari sistem',NULL,'127.0.0.1','2026-12-14 06:28:54'),(7,1,'auth.login','User',1,'Gerald Marentek (Administrator) masuk ke sistem',NULL,'127.0.0.1','2026-12-14 06:41:47');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_name_unique` (`name`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Makanan','makanan','Makanan ringan, mie instan, roti, dan sembako','2026-12-14 05:20:19','2026-12-14 05:20:19'),(2,'Minuman','minuman','Air mineral, teh, kopi siap minum, susu, dan jus','2026-12-14 05:20:19','2026-12-14 05:20:19'),(3,'Peralatan Rumah Tangga','peralatan-rumah-tangga','Kebutuhan dapur dan perlengkapan harian rumah','2026-12-14 05:20:19','2026-12-14 05:20:19'),(4,'Produk Kebersihan','produk-kebersihan','Detergen, sabun cuci piring, pembersih lantai','2026-12-14 05:20:19','2026-12-14 05:20:19'),(5,'Kebutuhan Pribadi','kebutuhan-pribadi','Sabun mandi, sampo, pasta gigi, dan perawatan diri','2026-12-14 05:20:19','2026-12-14 05:20:19');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_01_01_000001_create_inventory_tables',1),(5,'2026_01_01_000002_create_transactions_and_supporting_tables',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `transaction_id` bigint unsigned NOT NULL,
  `payment_method` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount_paid` bigint unsigned NOT NULL,
  `change_amount` bigint unsigned NOT NULL DEFAULT '0',
  `reference_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'paid',
  `paid_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payments_transaction_id_foreign` (`transaction_id`),
  KEY `payments_payment_method_index` (`payment_method`),
  CONSTRAINT `payments_transaction_id_foreign` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'transfer',63000,0,'REF-N8ENXB','paid','2026-12-08 04:12:00','2026-12-08 04:12:00','2026-12-08 04:12:00'),(2,2,'cash',70000,2500,NULL,'paid','2026-12-08 06:27:00','2026-12-08 06:27:00','2026-12-08 06:27:00'),(3,3,'cash',95000,1000,NULL,'paid','2026-12-08 08:13:00','2026-12-08 08:13:00','2026-12-08 08:13:00'),(4,4,'qris',116000,0,'REF-AI1AO5','paid','2026-12-08 10:46:00','2026-12-08 10:46:00','2026-12-08 10:46:00'),(5,5,'qris',119500,0,'REF-1UGF03','paid','2026-12-09 04:46:00','2026-12-09 04:46:00','2026-12-09 04:46:00'),(6,6,'transfer',79000,0,'REF-VHCV7O','paid','2026-12-09 06:15:00','2026-12-09 06:15:00','2026-12-09 06:15:00'),(7,7,'cash',60000,1000,NULL,'paid','2026-12-09 08:41:00','2026-12-09 08:41:00','2026-12-09 08:41:00'),(8,8,'cash',120000,500,NULL,'paid','2026-12-10 04:10:00','2026-12-10 04:10:00','2026-12-10 04:10:00'),(9,9,'qris',69000,0,'REF-ZRQKW3','paid','2026-12-10 06:24:00','2026-12-10 06:24:00','2026-12-10 06:24:00'),(10,10,'transfer',150500,0,'REF-SWSDXG','paid','2026-12-10 08:22:00','2026-12-10 08:22:00','2026-12-10 08:22:00'),(11,11,'cash',30000,2500,NULL,'paid','2026-12-11 04:11:00','2026-12-11 04:11:00','2026-12-11 04:11:00'),(12,12,'cash',70000,1000,NULL,'paid','2026-12-11 06:51:00','2026-12-11 06:51:00','2026-12-11 06:51:00'),(13,13,'qris',68500,0,'REF-G5A1CR','paid','2026-12-11 08:05:00','2026-12-11 08:05:00','2026-12-11 08:05:00'),(14,14,'transfer',27000,0,'REF-JVUTVU','paid','2026-12-11 10:48:00','2026-12-11 10:48:00','2026-12-11 10:48:00'),(15,15,'cash',85000,500,NULL,'paid','2026-12-11 12:45:00','2026-12-11 12:45:00','2026-12-11 12:45:00'),(16,16,'transfer',81500,0,'REF-ZY3ARH','paid','2026-12-12 04:14:00','2026-12-12 04:14:00','2026-12-12 04:14:00'),(17,17,'cash',60000,3000,NULL,'paid','2026-12-12 06:31:00','2026-12-12 06:31:00','2026-12-12 06:31:00'),(18,18,'cash',70000,4500,NULL,'paid','2026-12-12 08:10:00','2026-12-12 08:10:00','2026-12-12 08:10:00'),(19,19,'qris',55500,0,'REF-SIBWNX','paid','2026-12-12 10:37:00','2026-12-12 10:37:00','2026-12-12 10:37:00'),(20,20,'transfer',113500,0,'REF-KGKRNM','paid','2026-12-12 12:37:00','2026-12-12 12:37:00','2026-12-12 12:37:00'),(21,21,'qris',74500,0,'REF-JF8KEU','paid','2026-12-13 04:19:00','2026-12-13 04:19:00','2026-12-13 04:19:00'),(22,22,'transfer',62500,0,'REF-WRU3FN','paid','2026-12-13 06:51:00','2026-12-13 06:51:00','2026-12-13 06:51:00'),(23,23,'cash',55000,0,NULL,'paid','2026-12-13 08:21:00','2026-12-13 08:21:00','2026-12-13 08:21:00'),(24,24,'cash',35000,1000,NULL,'paid','2026-12-13 10:37:00','2026-12-13 10:37:00','2026-12-13 10:37:00'),(25,25,'qris',109500,0,'REF-EEKPUK','paid','2026-12-13 12:40:00','2026-12-13 12:40:00','2026-12-13 12:40:00'),(26,26,'cash',75000,4000,NULL,'paid','2026-12-14 04:12:00','2026-12-14 04:12:00','2026-12-14 04:12:00'),(27,27,'qris',26000,0,'REF-UOGG46','paid','2026-12-14 06:06:00','2026-12-14 06:06:00','2026-12-14 06:06:00'),(28,28,'transfer',97500,0,'REF-AIEUA7','paid','2026-12-14 08:13:00','2026-12-14 08:13:00','2026-12-14 08:13:00'),(29,29,'cash',40000,1000,NULL,'paid','2026-12-14 10:16:00','2026-12-14 10:16:00','2026-12-14 10:16:00'),(30,30,'cash',15000,0,NULL,'paid','2026-12-14 12:21:00','2026-12-14 12:21:00','2026-12-14 12:21:00'),(31,31,'cash',5000,1500,NULL,'paid','2026-12-14 05:30:40','2026-12-14 05:30:40','2026-12-14 05:30:40');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `barcode` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cost_price` bigint unsigned NOT NULL DEFAULT '0',
  `selling_price` bigint unsigned NOT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `min_stock` int NOT NULL DEFAULT '5',
  `unit` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pcs',
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_sku_unique` (`sku`),
  UNIQUE KEY `products_barcode_unique` (`barcode`),
  KEY `products_category_id_foreign` (`category_id`),
  KEY `products_name_index` (`name`),
  KEY `products_stock_index` (`stock`),
  KEY `products_is_active_index` (`is_active`),
  CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,'Indomie Goreng Original 85g','MKN-001','8998866200011',2600,3500,119,20,'pcs',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:30:40'),(2,1,'Indomie Soto Mie 70g','MKN-002','8998866200028',2500,3500,85,20,'pcs',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(3,1,'Chitato Sapi Panggang 68g','MKN-003','8998866200035',8500,11500,42,10,'pack',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(4,1,'Roti Tawar Sari Roti Kupas','MKN-004','8998866200042',13500,17500,4,8,'pack',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(5,1,'Biskuit Roma Kelapa 300g','MKN-005','8998866200059',9000,12500,28,8,'pack',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(6,1,'Minyak Goreng Bimoli 1L','MKN-006','8998866200066',16500,20500,3,10,'pouch',NULL,1,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(7,1,'Gula Pasir Gulaku 1kg','MKN-007','8998866200073',15000,18500,0,10,'pack',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(8,2,'Aqua Air Mineral 600ml','MNM-001','8998866200103',2800,4500,150,24,'botol',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(9,2,'Teh Pucuk Harum 350ml','MNM-002','8998866200110',3200,5000,96,20,'botol',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(10,2,'Ultra Milk Full Cream 250ml','MNM-003','8998866200127',5200,7500,54,12,'kotak',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(11,2,'Good Day Cappuccino 250ml','MNM-004','8998866200134',5500,8000,36,10,'botol',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(12,2,'Pocari Sweat 500ml','MNM-005','8998866200141',6200,9000,5,10,'botol',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(13,2,'Yakult 5 Pack','MNM-006','8998866200158',8800,11500,22,6,'pack',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(14,4,'Sunlight Jeruk Nipis 650ml','KBR-001','8998866200202',12000,16500,32,8,'pouch',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(15,4,'Rinso Anti Noda 770g','KBR-002','8998866200219',18500,24000,18,6,'pack',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(16,4,'Super Pell Pembersih Lantai 770ml','KBR-003','8998866200226',11000,15000,2,6,'pouch',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(17,5,'Lifebuoy Sabun Cair 400ml','PRB-001','8998866200301',19000,25500,26,6,'pouch',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(18,5,'Pepsodent White 190g','PRB-002','8998866200318',11500,15500,40,10,'pcs',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(19,5,'Tissue Paseo Smart 250 Sheets','PRB-003','8998866200325',10500,14500,0,8,'pack',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(20,3,'Baterai ABC Alkaline AA Isi 2','PRT-001','8998866200400',10000,14500,30,8,'pack',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20'),(21,3,'Spons Cuci Piring Scotch-Brite','PRT-002','8998866200417',6500,9500,25,6,'pcs',NULL,1,'2026-12-14 05:20:20','2026-12-14 05:20:20');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `return_details`
--

DROP TABLE IF EXISTS `return_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `return_details` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `return_id` bigint unsigned NOT NULL,
  `transaction_detail_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL,
  `refund_subtotal` bigint unsigned NOT NULL,
  `is_resellable` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `return_details_return_id_foreign` (`return_id`),
  KEY `return_details_transaction_detail_id_foreign` (`transaction_detail_id`),
  KEY `return_details_product_id_foreign` (`product_id`),
  CONSTRAINT `return_details_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `return_details_return_id_foreign` FOREIGN KEY (`return_id`) REFERENCES `returns` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `return_details_transaction_detail_id_foreign` FOREIGN KEY (`transaction_detail_id`) REFERENCES `transaction_details` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `return_details`
--

LOCK TABLES `return_details` WRITE;
/*!40000 ALTER TABLE `return_details` DISABLE KEYS */;
/*!40000 ALTER TABLE `return_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `returns`
--

DROP TABLE IF EXISTS `returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `returns` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `return_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_id` bigint unsigned NOT NULL,
  `processed_by` bigint unsigned NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_refund_amount` bigint unsigned NOT NULL DEFAULT '0',
  `returned_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `returns_return_number_unique` (`return_number`),
  KEY `returns_transaction_id_foreign` (`transaction_id`),
  KEY `returns_processed_by_foreign` (`processed_by`),
  CONSTRAINT `returns_processed_by_foreign` FOREIGN KEY (`processed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `returns_transaction_id_foreign` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `returns`
--

LOCK TABLES `returns` WRITE;
/*!40000 ALTER TABLE `returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_unique` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Administrator','Akses penuh seluruh operasional toko','2026-12-14 05:20:18','2026-12-14 05:20:18'),(2,'kasir','Kasir','Melayani transaksi penjualan & struk','2026-12-14 05:20:18','2026-12-14 05:20:18');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('ckzcfA3CVyYSnBP2L74YrOa7faudJOK3mKt3wOGb',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTo0OntzOjY6Il90b2tlbiI7czo0MDoia0JCUlZ2ZkREWTZGemdUUDN2eGF6Y0M3eThSd1VpRWJidm5QSzhPTiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6MzoidXJsIjthOjE6e3M6ODoiaW50ZW5kZWQiO3M6Mzk6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9jYXNoaWVyL2Rhc2hib2FyZCI7fX0=',1797230394),('miQkX5cRgGhxRT9EQpQzayTdYsaYeSFzrIcMm9LT',2,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 OPR/142.0.0.0','YTo0OntzOjY6Il90b2tlbiI7czo0MDoibUZMVHlxMURDS05KUDF4SXF3ZkNORzlVWXA1S2tJZWNja1dUNlNVRSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MjtzOjE3OiJwYXNzd29yZF9oYXNoX3dlYiI7czo2NDoiYjAwNWVmZGNkYWY2MTcyMDY5MDkyNDg0MmYyN2EwNzk0N2MyYmU0M2QyMjdjMGYzYzRiMjFiNTcwNjY2ZjVkZSI7fQ==',1797226241),('rdjlajBctreQeDCBUQww8B2C8dyDhXDBAAmLNzkY',1,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTo1OntzOjY6Il90b2tlbiI7czo0MDoieEEyY09HNlVBcU1hS05BVVZMNFQ3c3dUd3JHQUZnSGNnR3dWenppQSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fXM6NTA6ImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjtpOjE7czoxNzoicGFzc3dvcmRfaGFzaF93ZWIiO3M6NjQ6ImQ4N2I2MGMwMTI2ZmNmODVhOTFkZmY4YzYwN2VlOWFjNWM1ZjgzOWMyMzM4MzM5ODQ1MzQ5ZTJlYjU1MmQ4ZDciO30=',1797230539);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `type` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity_change` int NOT NULL,
  `stock_before` int NOT NULL,
  `stock_after` int NOT NULL,
  `reference_type` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_id` bigint unsigned DEFAULT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `stock_movements_product_id_foreign` (`product_id`),
  KEY `stock_movements_user_id_foreign` (`user_id`),
  KEY `stock_movements_reference_type_reference_id_index` (`reference_type`,`reference_id`),
  KEY `stock_movements_type_index` (`type`),
  KEY `stock_movements_created_at_index` (`created_at`),
  CONSTRAINT `stock_movements_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `stock_movements_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (1,1,1,'stock_in',120,0,120,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(2,2,1,'stock_in',85,0,85,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(3,3,1,'stock_in',42,0,42,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(4,4,1,'stock_in',4,0,4,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(5,5,1,'stock_in',28,0,28,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(6,6,1,'stock_in',3,0,3,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:19'),(7,8,1,'stock_in',150,0,150,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(8,9,1,'stock_in',96,0,96,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(9,10,1,'stock_in',54,0,54,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(10,11,1,'stock_in',36,0,36,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(11,12,1,'stock_in',5,0,5,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(12,13,1,'stock_in',22,0,22,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(13,14,1,'stock_in',32,0,32,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(14,15,1,'stock_in',18,0,18,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(15,16,1,'stock_in',2,0,2,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(16,17,1,'stock_in',26,0,26,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(17,18,1,'stock_in',40,0,40,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(18,20,1,'stock_in',30,0,30,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(19,21,1,'stock_in',25,0,25,NULL,NULL,'Stok awal pembukaan toko','2026-12-04 05:20:20'),(20,1,2,'sales',-1,120,119,'transaction',31,'Penjualan TRX-20261214-0006','2026-12-14 05:30:40');
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_settings`
--

DROP TABLE IF EXISTS `store_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `store_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `phone` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_footer` text COLLATE utf8mb4_unicode_ci,
  `default_min_stock` int unsigned NOT NULL DEFAULT '5',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_settings`
--

LOCK TABLES `store_settings` WRITE;
/*!40000 ALTER TABLE `store_settings` DISABLE KEYS */;
INSERT INTO `store_settings` VALUES (1,'KasirKu Minimarket','Cimanggis, Depok','022-7123456',NULL,'Terima kasih sudah berbelanja di KasirKu Minimarket!',5,'2026-12-14 05:20:19','2026-12-14 05:20:19');
/*!40000 ALTER TABLE `store_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transaction_details`
--

DROP TABLE IF EXISTS `transaction_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transaction_details` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `transaction_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `product_name_snapshot` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku_snapshot` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit_snapshot` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pcs',
  `cost_price_snapshot` bigint unsigned NOT NULL,
  `unit_price_snapshot` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL,
  `subtotal` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transaction_details_transaction_id_foreign` (`transaction_id`),
  KEY `transaction_details_product_id_foreign` (`product_id`),
  CONSTRAINT `transaction_details_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `transaction_details_transaction_id_foreign` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=97 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transaction_details`
--

LOCK TABLES `transaction_details` WRITE;
/*!40000 ALTER TABLE `transaction_details` DISABLE KEYS */;
INSERT INTO `transaction_details` VALUES (1,1,9,'Teh Pucuk Harum 350ml','MNM-002','botol',3200,5000,3,15000,'2026-12-08 04:12:00','2026-12-08 04:12:00'),(2,1,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,2,48000,'2026-12-08 04:12:00','2026-12-08 04:12:00'),(3,2,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,2,7000,'2026-12-08 06:27:00','2026-12-08 06:27:00'),(4,2,11,'Good Day Cappuccino 250ml','MNM-004','botol',5500,8000,2,16000,'2026-12-08 06:27:00','2026-12-08 06:27:00'),(5,2,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,1,11500,'2026-12-08 06:27:00','2026-12-08 06:27:00'),(6,2,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,2,33000,'2026-12-08 06:27:00','2026-12-08 06:27:00'),(7,3,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,2,9000,'2026-12-08 08:13:00','2026-12-08 08:13:00'),(8,3,11,'Good Day Cappuccino 250ml','MNM-004','botol',5500,8000,2,16000,'2026-12-08 08:13:00','2026-12-08 08:13:00'),(9,3,17,'Lifebuoy Sabun Cair 400ml','PRB-001','pouch',19000,25500,1,25500,'2026-12-08 08:13:00','2026-12-08 08:13:00'),(10,3,20,'Baterai ABC Alkaline AA Isi 2','PRT-001','pack',10000,14500,3,43500,'2026-12-08 08:13:00','2026-12-08 08:13:00'),(11,4,3,'Chitato Sapi Panggang 68g','MKN-003','pack',8500,11500,3,34500,'2026-12-08 10:46:00','2026-12-08 10:46:00'),(12,4,5,'Biskuit Roma Kelapa 300g','MKN-005','pack',9000,12500,3,37500,'2026-12-08 10:46:00','2026-12-08 10:46:00'),(13,4,18,'Pepsodent White 190g','PRB-002','pcs',11500,15500,1,15500,'2026-12-08 10:46:00','2026-12-08 10:46:00'),(14,4,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,3,28500,'2026-12-08 10:46:00','2026-12-08 10:46:00'),(15,5,5,'Biskuit Roma Kelapa 300g','MKN-005','pack',9000,12500,2,25000,'2026-12-09 04:46:00','2026-12-09 04:46:00'),(16,5,9,'Teh Pucuk Harum 350ml','MNM-002','botol',3200,5000,3,15000,'2026-12-09 04:46:00','2026-12-09 04:46:00'),(17,5,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,1,7500,'2026-12-09 04:46:00','2026-12-09 04:46:00'),(18,5,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,3,72000,'2026-12-09 04:46:00','2026-12-09 04:46:00'),(19,6,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,1,3500,'2026-12-09 06:15:00','2026-12-09 06:15:00'),(20,6,18,'Pepsodent White 190g','PRB-002','pcs',11500,15500,3,46500,'2026-12-09 06:15:00','2026-12-09 06:15:00'),(21,6,20,'Baterai ABC Alkaline AA Isi 2','PRT-001','pack',10000,14500,2,29000,'2026-12-09 06:15:00','2026-12-09 06:15:00'),(22,7,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,2,7000,'2026-12-09 08:41:00','2026-12-09 08:41:00'),(23,7,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,2,23000,'2026-12-09 08:41:00','2026-12-09 08:41:00'),(24,7,20,'Baterai ABC Alkaline AA Isi 2','PRT-001','pack',10000,14500,2,29000,'2026-12-09 08:41:00','2026-12-09 08:41:00'),(25,8,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,2,7000,'2026-12-10 04:10:00','2026-12-10 04:10:00'),(26,8,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,3,34500,'2026-12-10 04:10:00','2026-12-10 04:10:00'),(27,8,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,3,49500,'2026-12-10 04:10:00','2026-12-10 04:10:00'),(28,8,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,3,28500,'2026-12-10 04:10:00','2026-12-10 04:10:00'),(29,9,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,1,3500,'2026-12-10 06:24:00','2026-12-10 06:24:00'),(30,9,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,2,23000,'2026-12-10 06:24:00','2026-12-10 06:24:00'),(31,9,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,2,33000,'2026-12-10 06:24:00','2026-12-10 06:24:00'),(32,9,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,1,9500,'2026-12-10 06:24:00','2026-12-10 06:24:00'),(33,10,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,1,3500,'2026-12-10 08:22:00','2026-12-10 08:22:00'),(34,10,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,3,22500,'2026-12-10 08:22:00','2026-12-10 08:22:00'),(35,10,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,2,48000,'2026-12-10 08:22:00','2026-12-10 08:22:00'),(36,10,17,'Lifebuoy Sabun Cair 400ml','PRB-001','pouch',19000,25500,3,76500,'2026-12-10 08:22:00','2026-12-10 08:22:00'),(37,11,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,1,3500,'2026-12-11 04:11:00','2026-12-11 04:11:00'),(38,11,11,'Good Day Cappuccino 250ml','MNM-004','botol',5500,8000,3,24000,'2026-12-11 04:11:00','2026-12-11 04:11:00'),(39,12,3,'Chitato Sapi Panggang 68g','MKN-003','pack',8500,11500,1,11500,'2026-12-11 06:51:00','2026-12-11 06:51:00'),(40,12,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,3,13500,'2026-12-11 06:51:00','2026-12-11 06:51:00'),(41,12,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,3,34500,'2026-12-11 06:51:00','2026-12-11 06:51:00'),(42,12,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,1,9500,'2026-12-11 06:51:00','2026-12-11 06:51:00'),(43,13,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,2,7000,'2026-12-11 08:05:00','2026-12-11 08:05:00'),(44,13,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,2,33000,'2026-12-11 08:05:00','2026-12-11 08:05:00'),(45,13,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,3,28500,'2026-12-11 08:05:00','2026-12-11 08:05:00'),(46,14,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,3,10500,'2026-12-11 10:48:00','2026-12-11 10:48:00'),(47,14,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,1,16500,'2026-12-11 10:48:00','2026-12-11 10:48:00'),(48,15,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,2,9000,'2026-12-11 12:45:00','2026-12-11 12:45:00'),(49,15,9,'Teh Pucuk Harum 350ml','MNM-002','botol',3200,5000,1,5000,'2026-12-11 12:45:00','2026-12-11 12:45:00'),(50,15,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,3,22500,'2026-12-11 12:45:00','2026-12-11 12:45:00'),(51,15,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,2,48000,'2026-12-11 12:45:00','2026-12-11 12:45:00'),(52,16,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,1,3500,'2026-12-12 04:14:00','2026-12-12 04:14:00'),(53,16,3,'Chitato Sapi Panggang 68g','MKN-003','pack',8500,11500,3,34500,'2026-12-12 04:14:00','2026-12-12 04:14:00'),(54,16,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,2,15000,'2026-12-12 04:14:00','2026-12-12 04:14:00'),(55,16,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,3,28500,'2026-12-12 04:14:00','2026-12-12 04:14:00'),(56,17,9,'Teh Pucuk Harum 350ml','MNM-002','botol',3200,5000,3,15000,'2026-12-12 06:31:00','2026-12-12 06:31:00'),(57,17,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,1,16500,'2026-12-12 06:31:00','2026-12-12 06:31:00'),(58,17,17,'Lifebuoy Sabun Cair 400ml','PRB-001','pouch',19000,25500,1,25500,'2026-12-12 06:31:00','2026-12-12 06:31:00'),(59,18,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,2,7000,'2026-12-12 08:10:00','2026-12-12 08:10:00'),(60,18,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,3,13500,'2026-12-12 08:10:00','2026-12-12 08:10:00'),(61,18,11,'Good Day Cappuccino 250ml','MNM-004','botol',5500,8000,2,16000,'2026-12-12 08:10:00','2026-12-12 08:10:00'),(62,18,20,'Baterai ABC Alkaline AA Isi 2','PRT-001','pack',10000,14500,2,29000,'2026-12-12 08:10:00','2026-12-12 08:10:00'),(63,19,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,2,9000,'2026-12-12 10:37:00','2026-12-12 10:37:00'),(64,19,18,'Pepsodent White 190g','PRB-002','pcs',11500,15500,3,46500,'2026-12-12 10:37:00','2026-12-12 10:37:00'),(65,20,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,1,3500,'2026-12-12 12:37:00','2026-12-12 12:37:00'),(66,20,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,2,15000,'2026-12-12 12:37:00','2026-12-12 12:37:00'),(67,20,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,2,23000,'2026-12-12 12:37:00','2026-12-12 12:37:00'),(68,20,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,3,72000,'2026-12-12 12:37:00','2026-12-12 12:37:00'),(69,21,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,2,7000,'2026-12-13 04:19:00','2026-12-13 04:19:00'),(70,21,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,3,34500,'2026-12-13 04:19:00','2026-12-13 04:19:00'),(71,21,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,2,33000,'2026-12-13 04:19:00','2026-12-13 04:19:00'),(72,22,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,1,4500,'2026-12-13 06:51:00','2026-12-13 06:51:00'),(73,22,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,3,22500,'2026-12-13 06:51:00','2026-12-13 06:51:00'),(74,22,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,1,16500,'2026-12-13 06:51:00','2026-12-13 06:51:00'),(75,22,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,2,19000,'2026-12-13 06:51:00','2026-12-13 06:51:00'),(76,23,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,3,10500,'2026-12-13 08:21:00','2026-12-13 08:21:00'),(77,23,9,'Teh Pucuk Harum 350ml','MNM-002','botol',3200,5000,1,5000,'2026-12-13 08:21:00','2026-12-13 08:21:00'),(78,23,13,'Yakult 5 Pack','MNM-006','pack',8800,11500,2,23000,'2026-12-13 08:21:00','2026-12-13 08:21:00'),(79,23,14,'Sunlight Jeruk Nipis 650ml','KBR-001','pouch',12000,16500,1,16500,'2026-12-13 08:21:00','2026-12-13 08:21:00'),(80,24,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,1,3500,'2026-12-13 10:37:00','2026-12-13 10:37:00'),(81,24,3,'Chitato Sapi Panggang 68g','MKN-003','pack',8500,11500,1,11500,'2026-12-13 10:37:00','2026-12-13 10:37:00'),(82,24,21,'Spons Cuci Piring Scotch-Brite','PRT-002','pcs',6500,9500,2,19000,'2026-12-13 10:37:00','2026-12-13 10:37:00'),(83,25,5,'Biskuit Roma Kelapa 300g','MKN-005','pack',9000,12500,3,37500,'2026-12-13 12:40:00','2026-12-13 12:40:00'),(84,25,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,3,72000,'2026-12-13 12:40:00','2026-12-13 12:40:00'),(85,26,3,'Chitato Sapi Panggang 68g','MKN-003','pack',8500,11500,3,34500,'2026-12-14 04:12:00','2026-12-14 04:12:00'),(86,26,5,'Biskuit Roma Kelapa 300g','MKN-005','pack',9000,12500,1,12500,'2026-12-14 04:12:00','2026-12-14 04:12:00'),(87,26,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,1,24000,'2026-12-14 04:12:00','2026-12-14 04:12:00'),(88,27,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,3,10500,'2026-12-14 06:06:00','2026-12-14 06:06:00'),(89,27,18,'Pepsodent White 190g','PRB-002','pcs',11500,15500,1,15500,'2026-12-14 06:06:00','2026-12-14 06:06:00'),(90,28,15,'Rinso Anti Noda 770g','KBR-002','pack',18500,24000,3,72000,'2026-12-14 08:13:00','2026-12-14 08:13:00'),(91,28,17,'Lifebuoy Sabun Cair 400ml','PRB-001','pouch',19000,25500,1,25500,'2026-12-14 08:13:00','2026-12-14 08:13:00'),(92,29,10,'Ultra Milk Full Cream 250ml','MNM-003','kotak',5200,7500,2,15000,'2026-12-14 10:16:00','2026-12-14 10:16:00'),(93,29,11,'Good Day Cappuccino 250ml','MNM-004','botol',5500,8000,3,24000,'2026-12-14 10:16:00','2026-12-14 10:16:00'),(94,30,2,'Indomie Soto Mie 70g','MKN-002','pcs',2500,3500,3,10500,'2026-12-14 12:21:00','2026-12-14 12:21:00'),(95,30,8,'Aqua Air Mineral 600ml','MNM-001','botol',2800,4500,1,4500,'2026-12-14 12:21:00','2026-12-14 12:21:00'),(96,31,1,'Indomie Goreng Original 85g','MKN-001','pcs',2600,3500,1,3500,'2026-12-14 05:30:40','2026-12-14 05:30:40');
/*!40000 ALTER TABLE `transaction_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `transaction_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `idempotency_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cashier_id` bigint unsigned NOT NULL,
  `total_items` int unsigned NOT NULL,
  `subtotal` bigint unsigned NOT NULL,
  `total_amount` bigint unsigned NOT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `cancel_reason` text COLLATE utf8mb4_unicode_ci,
  `cancelled_by` bigint unsigned DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `transacted_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `transactions_transaction_number_unique` (`transaction_number`),
  UNIQUE KEY `transactions_idempotency_key_unique` (`idempotency_key`),
  KEY `transactions_cashier_id_foreign` (`cashier_id`),
  KEY `transactions_cancelled_by_foreign` (`cancelled_by`),
  KEY `transactions_status_index` (`status`),
  KEY `transactions_transacted_at_index` (`transacted_at`),
  CONSTRAINT `transactions_cancelled_by_foreign` FOREIGN KEY (`cancelled_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `transactions_cashier_id_foreign` FOREIGN KEY (`cashier_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,'TRX-20261208-0001','eca19064-8747-4247-8bc7-3a23f67df358',3,5,63000,63000,'completed',NULL,NULL,NULL,'2026-12-08 04:12:00','2026-12-08 04:12:00','2026-12-08 04:12:00'),(2,'TRX-20261208-0002','95287a0b-d486-4d74-9749-3a882a17ddff',2,7,67500,67500,'completed',NULL,NULL,NULL,'2026-12-08 06:27:00','2026-12-08 06:27:00','2026-12-08 06:27:00'),(3,'TRX-20261208-0003','1020b98d-5585-4186-8bd9-e1b0ad9dcb69',3,8,94000,94000,'completed',NULL,NULL,NULL,'2026-12-08 08:13:00','2026-12-08 08:13:00','2026-12-08 08:13:00'),(4,'TRX-20261208-0004','8aa3f3ae-7f17-4068-85e4-c19932400c64',2,10,116000,116000,'completed',NULL,NULL,NULL,'2026-12-08 10:46:00','2026-12-08 10:46:00','2026-12-08 10:46:00'),(5,'TRX-20261209-0001','d17d05b9-8389-432a-b472-a5562f6187b1',2,9,119500,119500,'completed',NULL,NULL,NULL,'2026-12-09 04:46:00','2026-12-09 04:46:00','2026-12-09 04:46:00'),(6,'TRX-20261209-0002','3d7872d1-c00c-430d-9f20-ee145b79e780',3,6,79000,79000,'completed',NULL,NULL,NULL,'2026-12-09 06:15:00','2026-12-09 06:15:00','2026-12-09 06:15:00'),(7,'TRX-20261209-0003','3ff72b9c-74f1-44fb-bd8f-5864d876c18c',2,6,59000,59000,'completed',NULL,NULL,NULL,'2026-12-09 08:41:00','2026-12-09 08:41:00','2026-12-09 08:41:00'),(8,'TRX-20261210-0001','a4b9b520-b3ca-4f28-b514-2c57d47685ef',3,11,119500,119500,'completed',NULL,NULL,NULL,'2026-12-10 04:10:00','2026-12-10 04:10:00','2026-12-10 04:10:00'),(9,'TRX-20261210-0002','5477a718-c48b-4004-b77c-73a314644937',2,6,69000,69000,'completed',NULL,NULL,NULL,'2026-12-10 06:24:00','2026-12-10 06:24:00','2026-12-10 06:24:00'),(10,'TRX-20261210-0003','bd2bd1a8-d508-4cc6-a4f1-2d9008f0b782',3,9,150500,150500,'completed',NULL,NULL,NULL,'2026-12-10 08:22:00','2026-12-10 08:22:00','2026-12-10 08:22:00'),(11,'TRX-20261211-0001','762ff31c-f9c4-4bde-93a9-320b29eb5a57',2,4,27500,27500,'completed',NULL,NULL,NULL,'2026-12-11 04:11:00','2026-12-11 04:11:00','2026-12-11 04:11:00'),(12,'TRX-20261211-0002','b7338537-29dc-4f92-8ee3-573d835b39e7',3,8,69000,69000,'completed',NULL,NULL,NULL,'2026-12-11 06:51:00','2026-12-11 06:51:00','2026-12-11 06:51:00'),(13,'TRX-20261211-0003','c3677241-3cc3-498d-849a-60f2a66a603f',2,7,68500,68500,'completed',NULL,NULL,NULL,'2026-12-11 08:05:00','2026-12-11 08:05:00','2026-12-11 08:05:00'),(14,'TRX-20261211-0004','53294181-6847-40be-9b1b-f5d45d5538a4',3,4,27000,27000,'completed',NULL,NULL,NULL,'2026-12-11 10:48:00','2026-12-11 10:48:00','2026-12-11 10:48:00'),(15,'TRX-20261211-0005','a6a2e0d7-4838-4a53-b718-2e7b292c7e66',2,8,84500,84500,'completed',NULL,NULL,NULL,'2026-12-11 12:45:00','2026-12-11 12:45:00','2026-12-11 12:45:00'),(16,'TRX-20261212-0001','1da4d403-f365-48d1-a474-c5b8fb402e08',3,9,81500,81500,'completed',NULL,NULL,NULL,'2026-12-12 04:14:00','2026-12-12 04:14:00','2026-12-12 04:14:00'),(17,'TRX-20261212-0002','b5f02617-d584-4a26-a7d5-313d77c16568',2,5,57000,57000,'completed',NULL,NULL,NULL,'2026-12-12 06:31:00','2026-12-12 06:31:00','2026-12-12 06:31:00'),(18,'TRX-20261212-0003','cb64b942-b82e-4f95-9a04-62f2a2d98d76',3,9,65500,65500,'completed',NULL,NULL,NULL,'2026-12-12 08:10:00','2026-12-12 08:10:00','2026-12-12 08:10:00'),(19,'TRX-20261212-0004','70164c39-fb24-4451-b133-e1aa4e19d402',2,5,55500,55500,'completed',NULL,NULL,NULL,'2026-12-12 10:37:00','2026-12-12 10:37:00','2026-12-12 10:37:00'),(20,'TRX-20261212-0005','575c92d5-551d-4481-b77e-180babe9a31f',3,8,113500,113500,'completed',NULL,NULL,NULL,'2026-12-12 12:37:00','2026-12-12 12:37:00','2026-12-12 12:37:00'),(21,'TRX-20261213-0001','6093b934-0dbd-4266-9c25-002438ccd1eb',2,7,74500,74500,'completed',NULL,NULL,NULL,'2026-12-13 04:19:00','2026-12-13 04:19:00','2026-12-13 04:19:00'),(22,'TRX-20261213-0002','25554435-2e8f-4a11-8040-41b405416f60',3,7,62500,62500,'completed',NULL,NULL,NULL,'2026-12-13 06:51:00','2026-12-13 06:51:00','2026-12-13 06:51:00'),(23,'TRX-20261213-0003','b802d543-20b1-4ec2-aab1-22b932476ede',2,7,55000,55000,'completed',NULL,NULL,NULL,'2026-12-13 08:21:00','2026-12-13 08:21:00','2026-12-13 08:21:00'),(24,'TRX-20261213-0004','3048831e-7f44-4456-83fa-0bcc05ef0387',3,4,34000,34000,'completed',NULL,NULL,NULL,'2026-12-13 10:37:00','2026-12-13 10:37:00','2026-12-13 10:37:00'),(25,'TRX-20261213-0005','434f5d00-cd5f-435c-ba10-cf642a8621bc',2,6,109500,109500,'completed',NULL,NULL,NULL,'2026-12-13 12:40:00','2026-12-13 12:40:00','2026-12-13 12:40:00'),(26,'TRX-20261214-0001','4907f72d-491c-449b-b55b-c043b35762c0',3,5,71000,71000,'completed',NULL,NULL,NULL,'2026-12-14 04:12:00','2026-12-14 04:12:00','2026-12-14 04:12:00'),(27,'TRX-20261214-0002','aba830f6-68d2-49c0-bf05-940427956f9d',2,4,26000,26000,'completed',NULL,NULL,NULL,'2026-12-14 06:06:00','2026-12-14 06:06:00','2026-12-14 06:06:00'),(28,'TRX-20261214-0003','bbbf3124-1dcc-496c-8d99-74a7007ab462',3,4,97500,97500,'completed',NULL,NULL,NULL,'2026-12-14 08:13:00','2026-12-14 08:13:00','2026-12-14 08:13:00'),(29,'TRX-20261214-0004','6e5d7606-1e41-4e49-928a-3054ad8b9148',2,5,39000,39000,'completed',NULL,NULL,NULL,'2026-12-14 10:16:00','2026-12-14 10:16:00','2026-12-14 10:16:00'),(30,'TRX-20261214-0005','80d9dec6-51e6-4458-b25d-0f2858c695c5',3,4,15000,15000,'completed',NULL,NULL,NULL,'2026-12-14 12:21:00','2026-12-14 12:21:00','2026-12-14 12:21:00'),(31,'TRX-20261214-0006','25c09ce8-0bf5-45a6-9156-95522a853ebe',2,1,3500,3500,'completed',NULL,NULL,NULL,'2026-12-14 05:30:40','2026-12-14 05:30:40','2026-12-14 05:30:40');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `role_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_unique` (`username`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_role_id_foreign` (`role_id`),
  KEY `users_is_active_index` (`is_active`),
  CONSTRAINT `users_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,'Gerald Marentek','admin','admin@kasirku.test',NULL,'$2y$12$H5NLyrrWiTgOMR9pQh9kCeh77rjwDFfDH7Pv6E6sIKgTdsWpO5jPS',1,'QuroEN4Jeor7JCmhFve0KxRDlIgCqIt7531owqXBJOun7uJ7pyINhPsySIWN','2026-12-14 05:20:19','2026-12-14 05:20:19'),(2,2,'Grace Marentek','kasir1','kasir1@kasirku.test',NULL,'$2y$12$vUSSPGuAgV8OlesA9hfvr.5RvDNfqt.hNeeE99IwSci5bm1HOaeUa',1,NULL,'2026-12-14 05:20:19','2026-12-14 05:20:19'),(3,2,'Budi Santoso','kasir2','kasir2@kasirku.test',NULL,'$2y$12$OrTGFIN0rIu2gWZXwbZxXeqUcotDlT.l45SoH5J5KodL63fxWCN3W',1,NULL,'2026-12-14 05:20:19','2026-12-14 05:20:19');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14 13:50:10
