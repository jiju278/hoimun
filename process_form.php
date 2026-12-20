<?php
//error_reporting(E_ALL);
//ini_set('display_errors', 1);
//ini_set('display_startup_errors', 1);
require_once "autoload.php";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    $secret = "secret";
    if (isset($_POST['submit'])) {
        $recaptcha = new \ReCaptcha\ReCaptcha($secret);
        $gRecaptchaResponse = $_POST['g-recaptcha-response'];
        $remoteIp = $_SERVER['REMOTE_ADDR'];
        // $resp = $recaptcha->setExpectedHostname('hoimun-wingtsun.fr')
                          // ->verify($gRecaptchaResponse, $remoteIp);
						  
		$resp = $recaptcha->verify($gRecaptchaResponse, $remoteIp);
		// echo $resp->getHostname();
        if ($resp->isSuccess()) {
            // Sanitize user input to prevent SQL injection and email injection
            $nom = htmlspecialchars($_POST["nom"]);
            $email = filter_var($_POST["email"], FILTER_SANITIZE_EMAIL);
            $objet = htmlspecialchars($_POST["objet"]);
            $message = htmlspecialchars($_POST["message"]);

            $to = "postmaster@hoimun-wingtsun.fr";
            $subject = "Nouveau message de formulaire de contact";
            // L'expéditeur est le site ; « Répondre » écrit bien au visiteur.
            $headers = "From: Hoimun Wingtsun <postmaster@hoimun-wingtsun.fr>\r\n";
            $headers .= "Reply-To: $email\r\n";
            $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

            $emailBody = "Nom: $nom\n";
            $emailBody .= "Email: $email\n";
            $emailBody .= "Objet: $objet\n\n";
            $emailBody .= "Message:\n$message";

            mail($to, $subject, $emailBody, $headers);

            // Optionally, redirect the user to a thank you page
            header("Location: thank_you.html");
            exit;
        } else {
            // $errors = $resp->getErrorCodes();
            // foreach ($resp->getErrorCodes() as $code) {
			// 	echo "Erreur: " . $code . "<br>";
			// }
        }
    } 
    // Optionally, redirect the user to an error page
    header("Location: error.html");
    exit;
    
}
?>