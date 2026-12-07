import React, { Component } from "react";
import SubodhaLogo from "../images/Subodha Logo_1.png";
import VELogo from "../images/VE logo.png";
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import { getConfig } from '@edx/frontend-platform';
import Cookies from 'js-cookie';
import axios from 'axios';

  class Login extends Component {
    constructor(props) {
      super(props);
      this.state = {
        darkLanguages: [],
        languages: [],
        email :'',
        password:'',
        forgotEmail:'',
        loginPage:true,
      };
    }

  handleBfcacheRestore = (event) => {
    if (event.persisted) {
      const edxloggedin = document.cookie.split(';').find(c => c.trim().startsWith('edxloggedin='));
      const isLoggedIn = edxloggedin && edxloggedin.trim().split('=')[1] === 'true';
      if (isLoggedIn) {
        window.location.replace(`${getConfig().LMS_BASE_URL}/dashboard`);
      }
    }
  }

  componentDidMount(){
    window.addEventListener('pageshow', this.handleBfcacheRestore);
    document.getElementById("auth_page_title").innerText = "Welcome to Subodha : Login Page| Subodha"
    setTimeout(() => {
      const announcer = document.getElementById('page-announcement-live');
      if (announcer) {
        announcer.textContent = '';
        setTimeout(() => { announcer.textContent = 'Login page opened'; }, 100);
      }
    }, 1000);
    // const mx_localizekey = getConfig().MX_LOCALIZEKEY;
    const mx_localizekey = Array.isArray(getConfig().MX_LOCALIZEKEY) 
    ? getConfig().MX_LOCALIZEKEY[0] 
    : getConfig().MX_LOCALIZEKEY;
    console.log("site domain at login page",  getConfig().SITE_DOMAIN[0])


    var darkLang = []
    var current_lang = Cookies.get('lang', { domain: getConfig().SITE_DOMAIN[0], path: '/', secure: false, sameSite: "Lax" })
    if (!current_lang) { // Check for undefined, null, or empty string
      current_lang = 'en';
    }
    // console.log("current lan", current_lang)
    // Translation provider switch: "localize" (default) or "a4i"
    const cfg = (k) => { const v = getConfig()[k]; return Array.isArray(v) ? v[0] : v; };
    const isLocalize = (cfg('MX_TRANSLATION_PROVIDER') || 'localize') !== 'a4i';
    if (isLocalize) {
      // localize.js loaded here (not index.html) so it can be switched off by config
      const localizeScript = document.createElement('script');
      localizeScript.src = "https://global.localizecdn.com/localize.js";
      localizeScript.onload = () => {
        Localize.initialize({ key: mx_localizekey, rememberLanguage: true, retranslateOnNewPhrases: true });
        loadLanguages();
      };
      document.body.append(localizeScript);
    } else if (!document.getElementById('a4i-sdk')) {
      const a4iScript = document.createElement('script');
      a4iScript.id = 'a4i-sdk';
      a4iScript.src = cfg('A4I_SDK_URL');
      a4iScript.setAttribute('data-site-id', cfg('A4I_SITE_ID'));
      a4iScript.setAttribute('data-api-base', cfg('A4I_API_BASE'));
      a4iScript.defer = true;
      document.body.append(a4iScript);
    }


    let selectTag = document.getElementById("langOptions");
    selectTag.setAttribute("notranslate", "");
    selectTag.addEventListener('click', this.handleLangOptionsClick);
    const lang_dict = []
    const loadLanguages = () => {
    if (!isLocalize) {
      lang_dict.push({ "name": "English", "code": "en" })
    } else
    Localize.getAvailableLanguages((error, data) => {
      data.map((e, i) => {
        var lang_name = e.name;
        if (e.code == "hi-IN" || e.code == "hi") {
          lang_name = e.name + "(Hindi)";
        } else if (e.code == "kn") {
          lang_name = e.name + "(Kannada)";
        } else if (e.code == "bn") {
          lang_name = e.name + "(Bangali)"
        }
        else if (e.code == "en") {
          lang_name = e.name + "(English)"
        } else if (e.code == "ta-IN") {
          // lang_name = e.name + "(Tamil (India))"
          lang_name = "தமிழ்(Tamil)"

        } else if (e.code == "or") {
          lang_name = e.name + "(Odia)"
        } else if (e.code == "ml-IN" || e.code == "ml") {
          lang_name = e.name + "(Malayalam)"
        }
        lang_dict.push({ "name": lang_name, "code": e.code })
      })
    });
    axios.get(`${getConfig().LMS_BASE_URL}` + '/mx-user-info/get_user_profile').then((res) => {
      for (let i = 0; i < res.data.dark_languages.length; i++) {
        var code = res.data.dark_languages[i][0]
        var name = res.data.dark_languages[i][1]
        if (code != 'en') {
          if (code == "hi-IN" || code == "hi") {
            name = name + "(Hindi)";
          } else if (code == "kn") {
            name = name + "(Kannada)";
          } else if (code == "bn") {
            name = name + "(Bangali)"
          } else if (code == "en") {
            name = name + "(English)"
          } else if (code == "ta-IN") {
            // name = name + "(Tamil (India))"
            name = "தமிழ்(Tamil)"

          } else if (code == "or") {
            name = name + "(Odia)"
          } else if (code == "ml-IN" || code == "ml") {
            name = name + "(Malayalam)"
          }
          else if (code == "gu") {
            name = name + "(Gujrati)"
          }

          darkLang.push(code)
          lang_dict.push({ "name": name, "code": code })
        }
      }
      if (!isLocalize && darkLang.length === 0) {
        selectTag.hidden = true; // only English released → no dropdown
      }
      this.setState({ languages: lang_dict })
      this.state.languages.map((lang, i) => {
        var option = new Option(lang.name, lang.code)
        selectTag.append(option)
      })
      const options = selectTag.options
      for (let i = 0; i < options.length; i++) {
        if (current_lang == options[i].value) {
          options[i].setAttribute("selected", true)
        }
        else{
          options[i].removeAttribute("selected", true)
        }
      }
    })
    };
    if (!isLocalize) loadLanguages();
    this.setState({ darkLanguages: darkLang })
    $('#langOptions > option').each(function () {
      if (current_lang == $(this).val()) {
        $(this).attr('selected', true);
      } else {
        $(this).removeAttr("selected");
      }
    })
  }
  componentWillUnmount() {
    window.removeEventListener('pageshow', this.handleBfcacheRestore);
  }

  requestConfig = {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    isPublic: true,
    'X-Csrftoken': Cookies.get('csrftoken') // Add CSRF token to the headers

  };

  SubmitLoginForm = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const nextUrl = urlParams.get('next');
    const payload = {
      email_or_username: "",
      email: this.state.email,
      password: this.state.password,
      ...(nextUrl && { next: nextUrl }),
    };
    getAuthenticatedHttpClient()
      .post(
        `${getConfig().LMS_BASE_URL}/api/user/v2/account/login_session/`,
        payload,
        this.requestConfig,
      ).then((res) => {
        if (res.status == 200 && res.data.success == true) {
          let redirectUrl = res.data.redirect_url;
          if (nextUrl && nextUrl.startsWith('/explore-courses') && getConfig().EXPLORE_COURSE_URL) {
            const mfeOrigin = new URL(getConfig().EXPLORE_COURSE_URL).origin;
            redirectUrl = mfeOrigin + nextUrl;
          }
          window.location = redirectUrl;
          Cookies.set('email', this.state.email, { domain: getConfig().SITE_DOMAIN[0], path: '/', secure: false, sameSite: "Lax" })
        }
        
      })
      .catch((error) => {
        if (error.response && error.response.status === 400) {
          const responseData = error.response.data;
          if (responseData.success === false && responseData.value) {
            // alert(`Login Failed: ${responseData.value}`);
            document.getElementById("login_error_box").style.display="block";
            document.getElementById("error_msg").innerHTML = responseData.value;
            const resetLink = document.querySelector('#error_msg .form-toggle[data-type="password-reset"]');
            if (resetLink) {
              resetLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.setState({ loginPage: false });
              });
            }
          } else {
            alert("Login Failed: Invalid request. Please check your input.");
          }
        } else {
          // Handle other types of errors
          console.error("An unexpected error occurred:", error);
          alert("An unexpected error occurred. Please try again later.");
        }
      });

  }
  

  ForgotPasswordForm = () => {
    getAuthenticatedHttpClient()
      .post(
        `${getConfig().LMS_BASE_URL}/account/password`,
        {
          "email": this.state.forgotEmail,
        },
        this.requestConfig,
      ).then((res) => {
        if(res.status == 200){
          this.setState({loginPage:true});

          document.getElementById("forgot_password_success").style.display="block";
        }
        
      })
      .catch((error) => {
        console.log(error.customAttributes.httpErrorResponseData)
        if (error.response && error.response.status === 400) {
          const responseData = error.response.data;
          if (responseData) {
            document.getElementById("login_pass_error_box").style.display="block";
            document.getElementById("error_pass_msg").innerHTML = responseData;
          } else {
            alert("Not able to process the request.");
          }
        } else {
          // Handle other types of errors
          console.error("An unexpected error occurred:", error);
          alert("An unexpected error occurred. Please try again later.");
        }
      })
  }

  handleLangOptionsClick = (e) => {
    var setLang = e.target.value
    localStorage.setItem("langButtonClicked", true);
    localStorage.setItem("lang", e.target.value)
    Cookies.remove('lang', { domain: getConfig().SITE_DOMAIN[0], path: '/', secure: false, sameSite: "Lax" })   
    Cookies.set('lang', setLang, { domain: getConfig().SITE_DOMAIN[0], path: '/', secure: false, sameSite: "Lax" })
    if (window.Localize) Localize.setLanguage(setLang);
    $('#langOptions > option').each(function () {
      if (setLang == $(this).val()) {
        $(this).attr('selected', true);
      } else {
        $(this).removeAttr("selected");
      }
    })

    if (window.Localize) setTimeout(() => {
      Localize.untranslate($(".myLang").get(0));
    }, 100);

  }

  
  render(){return (
    <div className="section-bkg-wrapper">
      <p id="lms-url" url-data={process.env.LMS_BASE_URL} hidden></p>
      <main id="main" tabIndex={-1} className="login-register-content">
        <div className="login-upper-logo">
          <p>
            <span tabIndex={0}>
              <img src={SubodhaLogo} alt='Subodha logo with tag line Learning for all' />
            </span>
            <span className="login-upper-text" tabIndex={0}>
              Subodha is a learning management system containing accessible resources for students with visual impairments and their educators.
            </span>
          </p>
          {getConfig().SITE_NOTICE_MESSAGE && (
            <p className="login-language-notice" tabIndex={0}>
              <strong>Notice:</strong> <span dangerouslySetInnerHTML={{ __html: getConfig().SITE_NOTICE_MESSAGE }} />
            </p>
          )}
        </div>
        <div id="content-container">
          <div id="login-and-registration-container" className="login-register">
            {this.state.loginPage ? <section id="login-anchor" className="form-type">
              <div id="login-form" className="form-wrapper">
                <div className="js-form-feedback" aria-live="assertive" tabIndex={-1}>
                  <div class="js-password-reset-success status submission-success" id="forgot_password_success" style={{display:"none"}}>
                    <h4 class="message-title">Check Your Email</h4>
                    <div class="message-copy">
                      <p>You entered <b>{this.forgotEmail}</b>. If this email address is associated with your Subodha account, we will send a message with password recovery instructions to this email address.</p><p>If you do not receive a password reset message after 1 minute, verify that you entered the correct email address, or check your spam folder.</p><p>If you need further assistance, <a href="">contact technical support</a>.</p>
                    </div>
                  </div>

                  <div className="js-form-feedback" id="login_error_box" aria-live="assertive" tabindex="-1" style={{display:"none"}}>
                    <div className="js-form-errors status submission-error">
                    <h4 className="message-title">We could not sign you in.</h4>
                    <ul className="message-copy">
                        <li id="error_msg"></li>
                    </ul>
                    </div>
                  </div>

                </div>
                <h2>Sign In</h2>
                <form id="login" className="login-form" tabIndex={-1} onSubmit={(e) => { e.preventDefault(); this.SubmitLoginForm() }}>
                  <div className="form-field">
                    <label for="login-email" aria-hidden="true">
                      <span className="label-text">Enter your Email ID below</span>
                    </label>
                    <input id="login-email" defaultValue={this.state.email} onChange={(e) => { this.setState({email:e.target.value}) }} type="email" name="email" className="input-block " minlength="3" maxlength="254" aria-label="Sign in Enter Your Email ID below" aria-hidden="false" focusable="true" tabIndex={0} />
                    <span id="login-email-validation-error" className="tip error" aria-live="assertive">
                      <span className="sr-only"></span>
                      <span id="login-email-validation-error-msg"></span>
                    </span>
                    <span className="tip tip-input" id="login-email-desc"></span>
                  </div>
                  <div className="form-field password-password">
                    <label for="login-password" aria-hidden="true">
                      <span className="label-text">Enter your Password below </span>
                      <span id="login-password-required-label" className="label-required hidden">
                      </span>
                      <span className="icon fa" id="login-password-validation-icon" aria-hidden="true"></span>
                    </label>
                    <input id="login-password" defaultValue={this.state.password} onChange={(e) => { this.setState({password:e.target.value}) }} type="password" name="password" className="input-block " maxlength="75" required="" aria-invalid={false} aria-label="Enter Your Password below" aria-hidden={false} focusable={true} tabIndex={0} />
                    <span id="login-password-validation-error" className="tip error" aria-live="assertive">
                      <span className="sr-only"></span>
                      <span id="login-password-validation-error-msg"></span>
                    </span>
                    <button type="button" className="forgot-password field-link" onClick={(e)=>{this.setState({loginPage:false})}}>Forgot Password?</button>
                  </div>
                  <button type="submit" className="action action-primary action-update js-login login-button">Sign in</button>
                  <div className="register-info-message">To create a new account please write to
                    <br></br><a href="mailto:subodhavisionempowertrust@gmail.com
">subodhavisionempowertrust@gmail.com
                  </a></div>
                </form>
              </div>
            </section> :
              <><section id="login-anchor" className="form-type"></section>
                <section id="password-reset-anchor" className="form-type">
                  {/* <div className="js-form-feedback" aria-live="assertive" tabIndex={-1}> */}

                  <div className="js-form-feedback" id="login_pass_error_box" aria-live="assertive" tabindex="-1" style={{display:"none"}}>
                    <div className="js-form-errors status submission-error">
                    <h4 className="message-title">An error occurred.</h4>
                    <ul className="message-copy">
                        <li id="error_pass_msg"></li>
                    </ul>
                    </div>
                  {/* </div> */}

                  </div>
                  <h1 className="section-title">Password assistance</h1>
                  <form id="password-reset" className="password-reset-form" tabIndex={-1} onSubmit={(e) => { e.preventDefault(); this.ForgotPasswordForm() }}>
                    <p className="action-label">Please enter your log-in or recovery email address below and we will send you an email with instructions.</p>
                    <label for="password-reset-email" aria-hidden="true">
                      <span className="label-text" style={{ color: "black" }}>Enter your Email ID below </span>
                    </label>
                    <input id="password-reset-email" defaultValue={this.state.forgotEmail} onChange={(e) => { this.setState({forgotEmail:e.target.value}) }} type="email" name="email" className="input-block " aria-describedby="password-reset-email-desc password-reset-email-validation-error" minlength="3" maxlength="254" placeholder="username@domain.com" aria-label="Enter Your Email ID below" aria-hidden="false" focusable="true" tabIndex={0} />
                    <button type="submit" className="action action-primary action-update js-reset">Recover my password</button>
                  </form>
                </section></>}
          </div>
        </div >
        <div className="login-bottom-logo">
          <div className="for-align">
            <div className="for-text">
              <span>powered by</span>
              <a className="subodha-logo">
                <img src={VELogo} alt='Vision Empower' /></a>
              <a className="edx-logo">
                <img src="https://files.edx.org/openedx-logos/open-edx-logo-tag.png" width="175" height="70" alt="Powered by Open edX" />
              </a>
            </div>
          </div>
        </div>
      </main >
    </div >
  )}
}

export default Login;